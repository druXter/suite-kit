// src/login-code.ts - Anmeldung mit einem Code per Mail (Idee Q18). Hier stecken nur die Regeln: Code erzeugen, als HMAC
// ablegen, prüfen, Versuche zählen. Datenbank, Cookie, Mail und Drosselung sind Sache des Tools.
//
// Ablauf:
//   1. Adresse eingegeben: `createLoginCode` liefert den Code (geht NUR in die Mail), ein Geheimnis für den Browser
//      (HttpOnly-Cookie) und die Zeile für die Datenbank.
//   2. Code eingegeben: `redeemLoginCode` zählt zuerst den Versuch und vergleicht erst danach. Die Reihenfolge steht hier
//      und nicht im Tool, weil sie die Grenze ausmacht: Wer erst vergleicht und dann zählt, lässt gleichzeitige
//      Anfragen beliebig oft raten.
//
// Ein Code gilt nur in dem Browser, der ihn angefordert hat, höchstens 10 Minuten, einmal und für 5 Versuche. Sechs
// Stellen sind schnell durchprobiert: Deshalb steht in der Datenbank kein einfacher Hash, sondern ein HMAC mit einem
// Geheimnis des Servers, und das Tool muss zusätzlich begrenzen, wie viele Codes es je Adresse verschickt.
import { createHash, createHmac, randomBytes, randomInt } from 'node:crypto'
import { safeEqual } from './secrets.js'

export const LOGIN_CODE_DIGITS = 6
export const LOGIN_CODE_TTL_MS = 10 * 60_000
export const LOGIN_CODE_MAX_ATTEMPTS = 5
/** Kürzer ist kein Geheimnis: `openssl rand -hex 32` ergibt 64 Zeichen. */
const MIN_SECRET_LENGTH = 32

/** Wofür der Code gilt, z.B. `login` oder `email-change` - ein Code für das eine gilt nie für das andere. */
export type LoginCodeInput = { email: string; purpose: string }

/** Zeile für die Datenbank. `browserHash` ist eindeutig, daran findet das Tool sie wieder. */
export type LoginCodeRecord = LoginCodeInput & { browserHash: string; codeHash: string; expiresAt: Date }

export type NewLoginCode = {
  /** Nur für die Mail - nie speichern, nie loggen. */
  code: string
  /** Nur für das Cookie des Browsers, der den Code angefordert hat. */
  browserToken: string
  record: LoginCodeRecord
}

function requireSecret(secret: string | undefined): string {
  if (!secret || secret.length < MIN_SECRET_LENGTH) throw new Error(`Das Geheimnis für Anmelde-Codes fehlt oder ist kürzer als ${MIN_SECRET_LENGTH} Zeichen`)
  return secret
}

/** Unter diesem Wert steht das Browser-Geheimnis in der Datenbank. */
export function loginCodeBrowserHash(browserToken: string): string {
  return createHash('sha256').update(browserToken).digest('hex')
}

function codeHash(secret: string, input: LoginCodeInput, browserToken: string, code: string): string {
  return createHmac('sha256', secret).update(['suite-login-code', input.purpose, input.email, browserToken, code].join('\u0000')).digest('hex')
}

export function createLoginCode(secret: string | undefined, input: LoginCodeInput, { ttlMs = LOGIN_CODE_TTL_MS, now = Date.now() }: { ttlMs?: number; now?: number } = {}): NewLoginCode {
  const key = requireSecret(secret)
  const code = String(randomInt(0, 10 ** LOGIN_CODE_DIGITS)).padStart(LOGIN_CODE_DIGITS, '0')
  const browserToken = randomBytes(32).toString('base64url')
  return {
    code,
    browserToken,
    record: {
      email: input.email,
      purpose: input.purpose,
      browserHash: loginCodeBrowserHash(browserToken),
      codeHash: codeHash(key, input, browserToken, code),
      expiresAt: new Date(now + Math.min(ttlMs, LOGIN_CODE_TTL_MS))
    }
  }
}

/** Eingabe aufräumen: „123 456“ und „123-456“ sind derselbe Code. null, wenn es keine sechs Ziffern sind. */
export function normalizeLoginCode(input: string): string | null {
  const digits = input.replace(/[\s-]+/g, '')
  return digits.length === LOGIN_CODE_DIGITS && /^[0-9]+$/.test(digits) ? digits : null
}

/** Code in zwei Blöcken für Mail und Anzeige: „123 456“. */
export function formatLoginCode(code: string): string {
  return `${code.slice(0, LOGIN_CODE_DIGITS / 2)} ${code.slice(LOGIN_CODE_DIGITS / 2)}`
}

export type LoginCodeStore = {
  /**
   * Einen Versuch verbrauchen, in EINER Anweisung mit den Bedingungen: `browserHash` und `purpose` passen, noch nicht
   * eingelöst, `expiresAt` nach `now`, weniger als `maxAttempts` Versuche. Trifft sie keine Zeile: null. Sonst die Zeile
   * mit dem NEUEN Stand der Versuche.
   */
  countAttempt(where: { browserHash: string; purpose: string; now: Date; maxAttempts: number }): Promise<{ email: string; codeHash: string; attempts: number } | null>
  /** Einlösen, ebenfalls in einer Anweisung (löschen oder markieren, solange nicht eingelöst). false: war schon eingelöst. */
  consume(where: { browserHash: string; purpose: string }): Promise<boolean>
}

/**
 * `malformed`: keine sechs Ziffern, kostet keinen Versuch. `wrong`: falsch, `attemptsLeft` weitere möglich (0 = neuen Code
 * anfordern). `expired`: kein offener Code in diesem Browser - abgelaufen, eingelöst, aufgebraucht oder nie angefordert.
 */
export type LoginCodeResult = { ok: true; email: string } | { ok: false; reason: 'malformed' | 'expired' } | { ok: false; reason: 'wrong'; attemptsLeft: number }

export async function redeemLoginCode(
  secret: string | undefined,
  input: { purpose: string; browserToken: string | undefined; code: string },
  store: LoginCodeStore,
  { now = Date.now(), maxAttempts = LOGIN_CODE_MAX_ATTEMPTS }: { now?: number; maxAttempts?: number } = {}
): Promise<LoginCodeResult> {
  const key = requireSecret(secret)
  if (!input.browserToken) return { ok: false, reason: 'expired' }
  const code = normalizeLoginCode(input.code)
  if (!code) return { ok: false, reason: 'malformed' }

  const { purpose } = input
  const browserHash = loginCodeBrowserHash(input.browserToken)
  const row = await store.countAttempt({ browserHash, purpose, now: new Date(now), maxAttempts })
  if (!row) return { ok: false, reason: 'expired' }
  if (!safeEqual(codeHash(key, { email: row.email, purpose }, input.browserToken, code), row.codeHash)) {
    return { ok: false, reason: 'wrong', attemptsLeft: Math.max(0, maxAttempts - row.attempts) }
  }
  return (await store.consume({ browserHash, purpose })) ? { ok: true, email: row.email } : { ok: false, reason: 'expired' }
}
