// src/participant.ts
import { CLAIM_LIMITS, lifetime, requireClaim, signCompact, verifySigned, type VerifyExpectation, type VerifyFailure } from './assertion.js'
import type { Signer } from './keys.js'
import { normalizeEmail } from '../web/input.js'
import { singleLine } from '../web/text.js'

/**
 * Teilnehmenden-Bestätigung: Ein Tool mit Teilnehmendenkonten (Gäste, Abstimmende - ohne jede
 * Verwaltungsrolle, z.B. `GuestUser` in rsvp-app) bestätigt einem anderen Tool, wer gerade bei
 * ihm eingeloggt ist. Gleiches Format und gleiche Prüfung wie die Login-Bestätigung
 * (assertion.ts), aber mit eigenem `typ` - BEWUSST kein Zusatzfeld in der Login-Bestätigung:
 * Ein Empfänger mit älterer suite-kit-Version würde ein unbekanntes Feld ignorieren und die
 * Person als Verwaltungskonto anlegen. Einen unbekannten `typ` lehnt dagegen jede Version ab.
 *
 * Datensparsam: `sub` ist eine PAARWEISE Kennung (für jeden Empfänger eine andere, vom Anbieter
 * festgelegt), dazu nur der Anzeigename - nie eine Rolle. Empfänger dürfen eine
 * Teilnehmenden-Bestätigung nie auf ein Verwaltungskonto abbilden (eigene Tabelle, eigene Sitzung).
 *
 * Die bestätigte E-Mail-Adresse steht nur darin, wenn der Anbieter sie genau diesem Tool gibt (seit v0.23.0,
 * SUITE_PARTICIPANT_EMAIL_APPS) - für Tools, die Erinnerungen verschicken. Empfänger vor v0.23.0 lehnen eine
 * Bestätigung mit Adresse ab, sie bekommen sie also nicht aus Versehen. Die Adresse ist eine Angabe, keine
 * Identität: Kein Tool führt darüber Konten zusammen.
 */

export const PARTICIPANT_TYP = 'suite-participant+v1'

export type ParticipantClaims = {
  iss: string
  aud: string
  /** Paarweise Kennung: für diesen Empfänger stabil, für andere Empfänger eine andere. */
  sub: string
  name: string
  /** Bestätigte Adresse, klein geschrieben - nur für Tools aus SUITE_PARTICIPANT_EMAIL_APPS. */
  email?: string
  nonce: string
  iat: number
  exp: number
}

export type ParticipantAssertionInput = { issuer: string; audience: string; subject: string; name: string; email?: string; nonce: string }

export function issueParticipantAssertion(
  signer: Signer,
  input: ParticipantAssertionInput,
  opts: { ttlSeconds?: number; now?: number } = {}
): string {
  // Ungültig heißt: laut scheitern statt still ohne Adresse ausstellen, die die Person gerade freigegeben hat.
  const email = input.email === undefined ? undefined : normalizeEmail(input.email)
  if (email === null) throw new Error('Ungültige E-Mail-Adresse für die Teilnehmenden-Bestätigung')
  const claims: ParticipantClaims = {
    iss: requireClaim(input.issuer, 'iss'),
    aud: requireClaim(input.audience, 'aud'),
    sub: requireClaim(input.subject, 'sub'),
    // Gekürzt wie bisher; leer geht nicht (der Prüfer verlangt einen Namen).
    name: requireClaim(singleLine(input.name).slice(0, CLAIM_LIMITS.name), 'name'),
    ...(email ? { email } : {}),
    nonce: requireClaim(input.nonce, 'nonce'),
    ...lifetime(opts)
  }
  return signCompact(signer, PARTICIPANT_TYP, claims)
}

export type ParticipantVerifyResult = { ok: true; claims: ParticipantClaims } | { ok: false; reason: VerifyFailure }

/** Wie verifyLoginAssertion, nur für Teilnehmende. Eine Login-Bestätigung scheitert hier an `unsupported-header`. */
export function verifyParticipantAssertion(token: string, expect: VerifyExpectation): ParticipantVerifyResult {
  const result = verifySigned(token, PARTICIPANT_TYP, expect, ({ name, email, role }) =>
    typeof name === 'string' && singleLine(name).length > 0 && name.length <= CLAIM_LIMITS.name && role === undefined
    && (email === undefined || (typeof email === 'string' && normalizeEmail(email) === email))
  )
  if (!result.ok) return result
  const { iss, aud, sub, name, email, nonce } = result.payload as Record<string, string>
  return { ok: true, claims: { iss, aud, sub, name: singleLine(name), ...(email ? { email } : {}), nonce, iat: result.iat, exp: result.exp } }
}
