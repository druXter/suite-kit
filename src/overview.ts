// src/overview.ts
import { lifetime, requireClaim, signCompact, verifySigned, type VerifyFailure } from './assertion.js'
import type { Signer } from './keys.js'
import { singleLine } from '../web/text.js'
import { readLimitedText } from '../web/body.js'

/**
 * Übersicht für Teilnehmende (Idee Q15): Der Anbieter der Teilnehmendenkonten (rsvp-app, „Mein Konto“) fragt ein
 * anderes Tool, was es für eine Person gerade hat - etwa „Silvester-Hütte: du bekommst 23,40 €“ aus einer Gruppenkasse.
 *
 * - Anfrage: kompaktes JWS wie die Teilnehmenden-Bestätigung (participant.ts), EIGENER `typ`, signiert mit dem
 *   Schlüssel des Anbieters, geprüft mit den Schlüsseln aus dessen Discovery - kein eigenes Secret je Paar. `sub` ist
 *   die paarweise Kennung, die der Anbieter genau diesem Tool bei der Anmeldung gibt; der Anbieter fragt also nur
 *   Tools, denen die Person zugestimmt hat. Kein Name, keine E-Mail. Fester `nonce` ("overview"): Die Anfrage ändert
 *   nichts, sie gilt höchstens 60 Sekunden und geht nur von Server zu Server.
 * - Antwort: JSON { version: 1, items: [...] } mit höchstens MAX_OVERVIEW_ITEMS Einträgen - nur Titel, kurze Angaben
 *   und Links ins Tool, keine Personen. Kennt das Tool die Person nicht: leere Liste. Links nur auf den Origin des
 *   Tools (parseOverviewResponse verwirft alles andere).
 *
 * Endpunkt beim Tool: POST /api/suite/overview, Body = Anfrage (text/plain).
 */

export const OVERVIEW_REQUEST_TYP = 'suite-overview-request+v1'
export const OVERVIEW_NONCE = 'overview'
export const OVERVIEW_PATH = '/api/suite/overview'
export const MAX_OVERVIEW_ITEMS = 20
export const OVERVIEW_LIMITS = { title: 120, detail: 200, badge: 40, url: 500 } as const

export type OverviewTone = 'positive' | 'negative' | 'neutral'
export type OverviewItem = { title: string; url: string; detail?: string; badge?: string; tone?: OverviewTone }
export type OverviewResponse = { version: 1; items: OverviewItem[] }

export type OverviewClaims = { iss: string; aud: string; sub: string; iat: number; exp: number }

/** Anfrage ausstellen (Anbieter). */
export function issueOverviewRequest(
  signer: Signer,
  input: { issuer: string; audience: string; subject: string },
  opts: { ttlSeconds?: number; now?: number } = {}
): string {
  return signCompact(signer, OVERVIEW_REQUEST_TYP, {
    iss: requireClaim(input.issuer, 'iss'),
    aud: requireClaim(input.audience, 'aud'),
    sub: requireClaim(input.subject, 'sub'),
    nonce: OVERVIEW_NONCE,
    ...lifetime({ ttlSeconds: Math.min(opts.ttlSeconds ?? 60, 60), now: opts.now })
  })
}

export type OverviewVerifyResult = { ok: true; claims: OverviewClaims } | { ok: false; reason: VerifyFailure }

/** Anfrage prüfen (Tool): Signatur mit den Schlüsseln des Anbieters, iss, aud, Zeiten. Kein Name, keine E-Mail. */
export function verifyOverviewRequest(
  token: string,
  expect: { issuer: string; audience: string; keys: { kid: string; publicKey: string }[]; now?: number }
): OverviewVerifyResult {
  const result = verifySigned(token, OVERVIEW_REQUEST_TYP, { ...expect, nonce: OVERVIEW_NONCE }, ({ name, email, role }) =>
    name === undefined && email === undefined && role === undefined
  )
  if (!result.ok) return result
  const { iss, aud, sub } = result.payload as Record<string, string>
  return { ok: true, claims: { iss, aud, sub, iat: result.iat, exp: result.exp } }
}

function text(value: unknown, max: number): string | null {
  if (typeof value !== 'string') return null
  const line = singleLine(value)
  return line ? line.slice(0, max) : null
}

/** Antwort bauen (Tool): kürzt und begrenzt, damit sie die Prüfung beim Anbieter sicher besteht. */
export function buildOverviewResponse(items: OverviewItem[]): OverviewResponse {
  return {
    version: 1,
    items: items.slice(0, MAX_OVERVIEW_ITEMS).map(item => ({
      title: text(item.title, OVERVIEW_LIMITS.title) ?? '',
      url: item.url,
      ...(text(item.detail, OVERVIEW_LIMITS.detail) ? { detail: text(item.detail, OVERVIEW_LIMITS.detail)! } : {}),
      ...(text(item.badge, OVERVIEW_LIMITS.badge) ? { badge: text(item.badge, OVERVIEW_LIMITS.badge)! } : {}),
      ...(item.tone ? { tone: item.tone } : {})
    })).filter(item => item.title)
  }
}

/**
 * Antwort prüfen (Anbieter): Form, Längen, höchstens MAX_OVERVIEW_ITEMS, Links nur auf `toolOrigin`. Ungültige
 * Einträge fallen weg, eine ganz unbrauchbare Antwort ergibt null.
 */
export function parseOverviewResponse(value: unknown, toolOrigin: string): OverviewItem[] | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null
  const { version, items } = value as Record<string, unknown>
  if (version !== 1 || !Array.isArray(items)) return null
  const parsed: OverviewItem[] = []
  for (const raw of items.slice(0, MAX_OVERVIEW_ITEMS)) {
    if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) continue
    const entry = raw as Record<string, unknown>
    const title = text(entry.title, OVERVIEW_LIMITS.title)
    if (!title || typeof entry.url !== 'string' || entry.url.length > OVERVIEW_LIMITS.url) continue
    let url: URL
    try {
      url = new URL(entry.url)
    } catch {
      continue
    }
    if (url.origin !== toolOrigin) continue
    const detail = text(entry.detail, OVERVIEW_LIMITS.detail)
    const badge = text(entry.badge, OVERVIEW_LIMITS.badge)
    const tone = entry.tone === 'positive' || entry.tone === 'negative' || entry.tone === 'neutral' ? entry.tone : undefined
    parsed.push({ title, url: url.href, ...(detail ? { detail } : {}), ...(badge ? { badge } : {}), ...(tone ? { tone } : {}) })
  }
  return parsed
}

/**
 * Übersicht bei einem Tool abrufen (Anbieter): POST an <toolOrigin>/api/suite/overview, ohne Weiterleitungen, mit
 * Timeout und begrenzter Antwort. null bei jedem Fehler - die Übersicht ist nur eine Zugabe.
 */
export async function fetchOverview(toolOrigin: string, request: string, opts: { timeoutMs?: number; maxBytes?: number } = {}): Promise<OverviewItem[] | null> {
  try {
    const response = await fetch(`${toolOrigin}${OVERVIEW_PATH}`, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body: request,
      redirect: 'error',
      cache: 'no-store',
      signal: AbortSignal.timeout(opts.timeoutMs ?? 3000)
    })
    if (!response.ok) return null
    const body = await readLimitedText(response, opts.maxBytes ?? 50_000)
    return body === null ? null : parseOverviewResponse(JSON.parse(body), toolOrigin)
  } catch {
    return null
  }
}

