// src/guests.ts
import { isAnswerId, type AnswerFailure } from './answer.js'
import { lifetime, requireClaim, signCompact, verifySigned, type VerifyFailure } from './assertion.js'
import type { Signer } from './keys.js'
import { singleLine } from '../web/text.js'
import { readLimitedText } from '../web/body.js'

/**
 * Gästeliste für Teilnehmende (Idee N17): Der Anbieter der Teilnehmendenkonten (Konto) holt bei einem Tool, wer bei einem
 * Eintrag der Übersicht (`guests`, overview.ts) noch dabei ist, etwa für die Terminseite der Android-App.
 *
 * - Eine EIGENE Anfrage statt eines Feldes der Übersicht: Hier stehen andere Personen. Die Übersicht legt die App auf dem Gerät
 *   ab, die Gästeliste bleibt nur, solange die Seite offen ist. Anbieter und App speichern sie nicht.
 * - Das Tool liefert nur, was die Person auf seiner eigenen Seite auch sähe, und prüft das bei jeder Anfrage neu. Nie Adressen,
 *   Telefonnummern oder Allergien.
 * - Nur lesen, deshalb der feste `nonce`. Kompaktes JWS mit eigenem `typ`, höchstens 60 Sekunden gültig.
 *
 * Endpunkt beim Tool: POST /api/suite/guests, Body = Anfrage (text/plain). 404: Eintrag unbekannt oder keine sichtbare Liste.
 */

export const GUESTS_REQUEST_TYP = 'suite-guests-request+v1'
export const GUESTS_NONCE = 'guests'
export const GUESTS_PATH = '/api/suite/guests'
export const MAX_GUESTS = 500
export const GUEST_LIMITS = { name: 120, with: 300, brings: 300, note: 1000, count: 100 } as const

const STATES = ['yes', 'maybe', 'waitlist', 'no'] as const
export type GuestState = (typeof STATES)[number]
export type Guest = {
  name: string
  state: GuestState
  /** Wie viele Personen diese Antwort umfasst, wenn es mehr als eine ist */
  count?: number
  /** Wer dazugehört, als Text: „+ Eva, Leo“ */
  with?: string
  /** Was die Person mitbringt */
  brings?: string
  /** Was sie dazu geschrieben hat, etwa der Grund einer Absage */
  note?: string
}
export type GuestList = { version: 1; guests: Guest[] }
export type GuestsClaims = { iss: string; aud: string; sub: string; iat: number; exp: number; item: string }

/** Anfrage ausstellen (Anbieter). Wirft bei ungültigem Eintrag. */
export function issueGuestsRequest(
  signer: Signer, input: { issuer: string; audience: string; subject: string; item: string }, opts: { ttlSeconds?: number; now?: number } = {}
): string {
  if (!isAnswerId(input.item)) throw new Error('Anfrage nicht ausgestellt: item ist ungültig')
  return signCompact(signer, GUESTS_REQUEST_TYP, {
    iss: requireClaim(input.issuer, 'iss'),
    aud: requireClaim(input.audience, 'aud'),
    sub: requireClaim(input.subject, 'sub'),
    nonce: GUESTS_NONCE,
    item: input.item,
    ...lifetime({ ttlSeconds: Math.min(opts.ttlSeconds ?? 60, 60), now: opts.now })
  })
}

export type GuestsVerifyResult = { ok: true; claims: GuestsClaims } | { ok: false; reason: VerifyFailure }

/** Anfrage prüfen (Tool). */
export function verifyGuestsRequest(
  token: string, expect: { issuer: string; audience: string; keys: { kid: string; publicKey: string }[]; now?: number }
): GuestsVerifyResult {
  const result = verifySigned(token, GUESTS_REQUEST_TYP, { ...expect, nonce: GUESTS_NONCE }, ({ item, name, email, role }) =>
    name === undefined && email === undefined && role === undefined && isAnswerId(item)
  )
  if (!result.ok) return result
  const { iss, aud, sub, item } = result.payload as Record<string, string>
  return { ok: true, claims: { iss, aud, sub, item, iat: result.iat, exp: result.exp } }
}

const text = (value: unknown, max: number): string | null => (typeof value === 'string' && singleLine(value) ? singleLine(value).slice(0, max) : null)

/** Für beide Seiten gleich: kürzt und nimmt nur die bekannten Felder. null ohne Namen oder mit unbekanntem Stand. */
function guestOf(value: unknown): Guest | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null
  const raw = value as Record<string, unknown>
  const name = text(raw.name, GUEST_LIMITS.name)
  const state = STATES.find(known => known === raw.state)
  if (!name || !state) return null
  const count = Number.isInteger(raw.count) && (raw.count as number) > 1 ? Math.min(raw.count as number, GUEST_LIMITS.count) : null
  const [company, brings, note] = [text(raw.with, GUEST_LIMITS.with), text(raw.brings, GUEST_LIMITS.brings), text(raw.note, GUEST_LIMITS.note)]
  return { name, state, ...(count ? { count } : {}), ...(company ? { with: company } : {}), ...(brings ? { brings } : {}), ...(note ? { note } : {}) }
}

const guestsOf = (items: unknown[]): Guest[] => items.slice(0, MAX_GUESTS).map(guestOf).filter(guest => guest !== null)

/** Antwort bauen (Tool). */
export function buildGuestList(guests: Guest[]): GuestList {
  return { version: 1, guests: guestsOf(guests) }
}

/** Antwort prüfen (Anbieter). Ungültige Einträge fallen weg, eine ganz unbrauchbare Antwort ergibt null. */
export function parseGuestList(value: unknown): GuestList | null {
  if (typeof value !== 'object' || value === null) return null
  const { version, guests } = value as Record<string, unknown>
  return version === 1 && Array.isArray(guests) ? { version: 1, guests: guestsOf(guests) } : null
}

/** Beim Tool abrufen (Anbieter). `gone`: gibt es für die Person nicht (mehr). `failed`: keine brauchbare Reaktion. */
export async function fetchGuestList(toolOrigin: string, request: string, opts: { timeoutMs?: number } = {}): Promise<GuestList | AnswerFailure> {
  try {
    const response = await fetch(`${toolOrigin}${GUESTS_PATH}`, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body: request,
      redirect: 'error',
      cache: 'no-store',
      signal: AbortSignal.timeout(opts.timeoutMs ?? 5000)
    })
    if (response.status === 404) return 'gone'
    if (!response.ok) return 'failed'
    const body = await readLimitedText(response, 1_000_000)
    return (body === null ? null : parseGuestList(JSON.parse(body))) ?? 'failed'
  } catch {
    return 'failed'
  }
}
