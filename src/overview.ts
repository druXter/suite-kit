// src/overview.ts
import { lifetime, requireClaim, signCompact, verifySigned, type VerifyFailure } from './assertion.js'
import { isAnswerId } from './answer.js'
import type { Signer } from './keys.js'
import { singleLine } from '../web/text.js'
import { readLimitedText } from '../web/body.js'

/**
 * Übersicht für Teilnehmende (Idee Q15): Der Anbieter der Teilnehmendenkonten (rsvp-app oder Konto, „Mein Konto“) fragt ein
 * anderes Tool, was es für eine Person gerade hat - etwa „Silvester-Hütte: du bekommst 23,40 €“ aus einer Gruppenkasse.
 *
 * - Anfrage: kompaktes JWS wie die Teilnehmenden-Bestätigung (participant.ts), EIGENER `typ`, signiert mit dem
 *   Schlüssel des Anbieters, geprüft mit den Schlüsseln aus dessen Discovery - kein eigenes Secret je Paar. `sub` ist
 *   die paarweise Kennung, die der Anbieter genau diesem Tool bei der Anmeldung gibt; der Anbieter fragt also nur
 *   Tools, denen die Person zugestimmt hat. Kein Name, keine E-Mail. Fester `nonce` ("overview"): Die Anfrage ändert
 *   nichts, sie gilt höchstens 60 Sekunden und geht nur von Server zu Server.
 * - Antwort: JSON { version: 1, items: [...] } mit höchstens MAX_OVERVIEW_ITEMS Einträgen - nur Titel, kurze Angaben
 *   und Links ins Tool, keine Personen. Kennt das Tool die Person nicht: leere Liste. Links nur auf den Origin des
 *   Tools (parseOverviewResponse verwirft alles andere). Seit v0.23.0 optional: `at` (Zeitpunkt, für „Als Nächstes“),
 *   `todo` (die Person muss noch etwas tun) und `links` (weitere Knöpfe), seit v0.25.0 `answer` (answer.ts), seit
 *   v0.28.0 `guests` (guests.ts). Ältere
 *   Anbieter übergehen sie.
 * - Einzelheiten (seit v0.26.0): Fragt der Anbieter mit `details: true`, legt das Tool `more` dazu (Ort, Ende, Beschreibung,
 *   eigene Angaben, Einlass-Code), etwa für die Terminseite der Android-App. Nur auf Anfrage, weil mehr über die Person
 *   darin steht. Ältere Tools übergehen den Wunsch, ältere Anbieter fragen nicht danach.
 *
 * Endpunkt beim Tool: POST /api/suite/overview, Body = Anfrage (text/plain).
 */

export const OVERVIEW_REQUEST_TYP = 'suite-overview-request+v1'
export const OVERVIEW_NONCE = 'overview'
export const OVERVIEW_PATH = '/api/suite/overview'
export const MAX_OVERVIEW_ITEMS = 20
export const MAX_OVERVIEW_LINKS = 6
export const MAX_OVERVIEW_FACTS = 10
export const OVERVIEW_LIMITS = { title: 120, detail: 200, badge: 40, url: 500, label: 60, place: 200, about: 1500, fact: 200, code: 300 } as const

export type OverviewTone = 'positive' | 'negative' | 'neutral'
export type OverviewLink = { label: string; url: string }
export type OverviewFact = { label: string; value: string }
/** Einzelheiten zu einem Eintrag, nur auf Anfrage (`details`). Alles optional. */
export type OverviewDetails = {
  /** Ende (ISO 8601 mit Zeitzone) */
  end?: string
  /** Ort oder Adresse, als Text für eine Karten-App */
  place?: string
  /** Beschreibung, Zeilenumbrüche bleiben */
  about?: string
  /** Eigene Angaben der Person, z.B. „Essenswunsch: Vegan“, höchstens MAX_OVERVIEW_FACTS. Nichts über andere, keine Allergien. */
  facts?: OverviewFact[]
  /** Einlass-Code: Inhalt des QR-Codes, den die Person vorzeigt. Der Anbieter öffnet ihn nie. */
  pass?: { code: string; hint?: string }
}
export type OverviewItem = {
  title: string
  url: string
  detail?: string
  badge?: string
  tone?: OverviewTone
  /** Zeitpunkt (ISO 8601 mit Zeitzone), z.B. Beginn des Termins oder der Schicht. */
  at?: string
  /** Es ist noch etwas zu tun, z.B. auf eine Einladung zu antworten. */
  todo?: true
  /** Weitere Knöpfe, höchstens MAX_OVERVIEW_LINKS. */
  links?: OverviewLink[]
  /** Der Eintrag lässt sich über den Anbieter beantworten (answer.ts): seine Kennung beim Tool. */
  answer?: string
  /** Zum Eintrag gibt es eine Gästeliste, die die Person sehen darf (guests.ts): seine Kennung beim Tool. */
  guests?: string
  more?: OverviewDetails
}
export type OverviewResponse = { version: 1; items: OverviewItem[] }

export type OverviewClaims = {
  iss: string; aud: string; sub: string; iat: number; exp: number
  /** Der Anbieter möchte auch `more` */
  details?: true
}

/** Anfrage ausstellen (Anbieter). */
export function issueOverviewRequest(
  signer: Signer,
  input: { issuer: string; audience: string; subject: string; details?: boolean },
  opts: { ttlSeconds?: number; now?: number } = {}
): string {
  return signCompact(signer, OVERVIEW_REQUEST_TYP, {
    iss: requireClaim(input.issuer, 'iss'),
    aud: requireClaim(input.audience, 'aud'),
    sub: requireClaim(input.subject, 'sub'),
    nonce: OVERVIEW_NONCE,
    ...(input.details ? { details: true } : {}),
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
  return { ok: true, claims: { iss, aud, sub, iat: result.iat, exp: result.exp, ...(result.payload.details === true ? { details: true as const } : {}) } }
}

function text(value: unknown, max: number): string | null {
  if (typeof value !== 'string') return null
  const line = singleLine(value)
  return line ? line.slice(0, max) : null
}

/** Wie `text`, aber mit Zeilenumbrüchen (höchstens zwei am Stück). */
function paragraph(value: unknown, max: number): string | null {
  if (typeof value !== 'string') return null
  const lines = value.replace(/\r\n?|[\u0085\u2028\u2029]/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f]+/g, ' ')
  return lines.replace(/\n{3,}/g, '\n\n').trim().slice(0, max).trim() || null
}

const ISO_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d{1,9})?)?(Z|[+-]\d{2}:\d{2})$/

/** Nur mit Zeitzone: Ohne sie hinge die Uhrzeit davon ab, wo der Server des Anbieters steht. */
function isoTime(value: unknown): string | null {
  if (typeof value !== 'string' || !ISO_TIME.test(value)) return null
  const time = new Date(value)
  return Number.isNaN(time.getTime()) ? null : time.toISOString()
}

/** Link ins Tool selbst, sonst null. */
function toolUrl(value: unknown, toolOrigin: string): string | null {
  if (typeof value !== 'string' || value.length > OVERVIEW_LIMITS.url) return null
  try {
    const url = new URL(value)
    return url.origin === toolOrigin ? url.href : null
  } catch {
    return null
  }
}

function linkList(value: unknown, url: (value: unknown) => string | null): OverviewLink[] {
  if (!Array.isArray(value)) return []
  return value.slice(0, MAX_OVERVIEW_LINKS).flatMap((raw: unknown) => {
    if (typeof raw !== 'object' || raw === null) return []
    const label = text((raw as Record<string, unknown>).label, OVERVIEW_LIMITS.label)
    const href = url((raw as Record<string, unknown>).url)
    return label && href ? [{ label, url: href }] : []
  })
}

/** Für beide Seiten gleich: kürzt und lässt Ungültiges weg. null, wenn nichts übrig bleibt. */
function detailsOf(value: unknown): OverviewDetails | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null
  const raw = value as Record<string, unknown>
  const end = isoTime(raw.end)
  const place = text(raw.place, OVERVIEW_LIMITS.place)
  const about = paragraph(raw.about, OVERVIEW_LIMITS.about)
  const facts = (Array.isArray(raw.facts) ? raw.facts : []).slice(0, MAX_OVERVIEW_FACTS).flatMap((fact: unknown) => {
    const { label, value } = (fact ?? {}) as Record<string, unknown>
    const [name, content] = [text(label, OVERVIEW_LIMITS.label), text(value, OVERVIEW_LIMITS.fact)]
    return name && content ? [{ label: name, value: content }] : []
  })
  const { code, hint } = (raw.pass ?? {}) as Record<string, unknown>
  // Nie kürzen: Ein halber Code öffnet keine Tür.
  const passCode = typeof code === 'string' && code.length <= OVERVIEW_LIMITS.code && code === text(code, OVERVIEW_LIMITS.code) ? code : null
  const passHint = text(hint, OVERVIEW_LIMITS.fact)
  const details: OverviewDetails = {
    ...(end ? { end } : {}),
    ...(place ? { place } : {}),
    ...(about ? { about } : {}),
    ...(facts.length ? { facts } : {}),
    ...(passCode ? { pass: { code: passCode, ...(passHint ? { hint: passHint } : {}) } } : {})
  }
  return Object.keys(details).length ? details : null
}

/** Antwort bauen (Tool): kürzt und begrenzt, damit sie die Prüfung beim Anbieter sicher besteht. */
export function buildOverviewResponse(items: OverviewItem[]): OverviewResponse {
  return {
    version: 1,
    items: items.slice(0, MAX_OVERVIEW_ITEMS).map(item => {
      const at = isoTime(item.at)
      const links = linkList(item.links, url => (typeof url === 'string' ? url : null))
      const more = detailsOf(item.more)
      return {
        title: text(item.title, OVERVIEW_LIMITS.title) ?? '',
        url: item.url,
        ...(text(item.detail, OVERVIEW_LIMITS.detail) ? { detail: text(item.detail, OVERVIEW_LIMITS.detail)! } : {}),
        ...(text(item.badge, OVERVIEW_LIMITS.badge) ? { badge: text(item.badge, OVERVIEW_LIMITS.badge)! } : {}),
        ...(item.tone ? { tone: item.tone } : {}),
        ...(at ? { at } : {}),
        ...(item.todo ? { todo: true as const } : {}),
        ...(links.length ? { links } : {}),
        ...(isAnswerId(item.answer) ? { answer: item.answer } : {}),
        ...(isAnswerId(item.guests) ? { guests: item.guests } : {}),
        ...(more ? { more } : {})
      }
    }).filter(item => item.title)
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
    const url = toolUrl(entry.url, toolOrigin)
    if (!title || !url) continue
    const detail = text(entry.detail, OVERVIEW_LIMITS.detail)
    const badge = text(entry.badge, OVERVIEW_LIMITS.badge)
    const tone = entry.tone === 'positive' || entry.tone === 'negative' || entry.tone === 'neutral' ? entry.tone : undefined
    const at = isoTime(entry.at)
    const links = linkList(entry.links, link => toolUrl(link, toolOrigin))
    const more = detailsOf(entry.more)
    parsed.push({
      title,
      url,
      ...(detail ? { detail } : {}),
      ...(badge ? { badge } : {}),
      ...(tone ? { tone } : {}),
      ...(at ? { at } : {}),
      ...(entry.todo === true ? { todo: true as const } : {}),
      ...(links.length ? { links } : {}),
      ...(isAnswerId(entry.answer) ? { answer: entry.answer } : {}),
      ...(isAnswerId(entry.guests) ? { guests: entry.guests } : {}),
      ...(more ? { more } : {})
    })
  }
  return parsed
}

/**
 * Übersicht bei einem Tool abrufen (Anbieter): POST an <toolOrigin>/api/suite/overview, ohne Weiterleitungen, mit
 * Timeout und begrenzter Antwort. null bei jedem Fehler - die Übersicht ist nur eine Zugabe. 404 ist kein Fehler: Das
 * Tool nimmt Teilnehmendenkonten an, bietet aber keine Übersicht (etwa das Abstimmungstool).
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
    if (response.status === 404) return []
    if (!response.ok) return null
    const body = await readLimitedText(response, opts.maxBytes ?? 300_000)
    return body === null ? null : parseOverviewResponse(JSON.parse(body), toolOrigin)
  } catch {
    return null
  }
}

