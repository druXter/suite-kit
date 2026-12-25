// src/config.ts
import { normalizeOrigin } from './origin.js'

/**
 * Einheitliche Env-Konfiguration für alle Tools der Suite. Ungültige Einträge werden
 * mit einer Warnung verworfen statt das Tool abstürzen zu lassen - beide Listen
 * schränken nur ein (weniger Anbieter, weniger erlaubte Empfänger), verworfene
 * Einträge sind also die sichere Richtung, und ein Tippfehler in der Föderation darf
 * das eigenständige Tool nicht lahmlegen.
 */

export type IdpConfig = {
  /** Origin des Anbieter-Tools. */
  issuer: string
  /** Anzeigename auf dem Login-Button; Fallback ist der Name aus dem Discovery-Dokument. */
  label?: string
  /** Beim ersten Login automatisch ein lokales Konto ohne Passwort anlegen. Standard: ja. */
  autoProvision: boolean
  /** Einen Admin des Anbieters hier ebenfalls als Admin führen. Standard: nein (Creator). */
  mapAdminRole: boolean
  /**
   * Anmeldung mit Teilnehmendenkonten dieses Anbieters annehmen (participant.ts). Standard: nein.
   * Abschalten muss beim Empfänger bestehende Teilnehmenden-Sitzungen sofort unwirksam machen.
   */
  participants: boolean
  /**
   * Anmeldung mit Verwaltungskonten dieses Anbieters annehmen (assertion.ts). Standard: ja. `false` für Anbieter, bei
   * denen sich jede*r registrieren kann (Tool Konto): kein Knopf bei der Verwaltung, keine Verknüpfung dort, und der
   * Empfänger lehnt eine Login-Bestätigung ab, selbst wenn der Anbieter eine ausstellt.
   */
  staff: boolean
}

/**
 * SUITE_TRUSTED_APPS (Anbieter-Seite): kommagetrennte Origins der Tools, die
 * Login-Bestätigungen von diesem Tool empfangen dürfen. Gleiches Format für
 * SUITE_PARTICIPANT_APPS (Tools, die Teilnehmenden-Bestätigungen bekommen) - `name` nur für die Warnung.
 */
export function parseTrustedApps(value: string | undefined, name = 'SUITE_TRUSTED_APPS'): string[] {
  if (!value?.trim()) return []
  const origins: string[] = []
  for (const raw of value.split(',')) {
    if (!raw.trim()) continue
    const origin = normalizeOrigin(raw)
    if (origin) origins.push(origin)
    else console.warn(`[suite-kit] ${name}: "${raw.trim()}" ist kein gültiger Origin und wird ignoriert`)
  }
  return origins
}

/**
 * SUITE_PARTICIPANT_EMAIL_APPS (Anbieter, seit v0.23.0): Tools, deren Teilnehmenden-Bestätigung auch die bestätigte
 * E-Mail-Adresse trägt. Nur Tools, die auch in SUITE_PARTICIPANT_APPS stehen - die Liste erweitert, was ein Tool
 * bekommt, sie lässt keines neu zu.
 */
export function parseParticipantEmailApps(value: string | undefined, participantApps: string[]): string[] {
  return parseTrustedApps(value, 'SUITE_PARTICIPANT_EMAIL_APPS').filter(app => {
    if (participantApps.includes(app)) return true
    console.warn(`[suite-kit] SUITE_PARTICIPANT_EMAIL_APPS: "${app}" steht nicht in SUITE_PARTICIPANT_APPS und wird ignoriert`)
    return false
  })
}

/**
 * SUITE_IDPS (Empfänger-Seite): Anbieter, deren Logins dieses Tool akzeptiert. Entweder
 * kommagetrennte Origins (`https://rsvp.example.de,https://plaetze.example.de`) mit
 * den Standardwerten, oder ein JSON-Array für Einzeleinstellungen:
 * `[{"issuer":"https://rsvp.example.de","label":"rsvp-app","autoProvision":true,"mapAdminRole":false,"participants":true}]`
 */
export function parseIdpConfig(value: string | undefined): IdpConfig[] {
  const trimmed = value?.trim()
  if (!trimmed) return []

  let entries: { issuer: string; label?: string; autoProvision?: unknown; mapAdminRole?: unknown; participants?: unknown; staff?: unknown }[]
  if (trimmed.startsWith('[')) {
    try {
      const parsed: unknown = JSON.parse(trimmed)
      if (!Array.isArray(parsed)) throw new Error('kein Array')
      entries = parsed.filter((e): e is { issuer: string } => !!e && typeof e === 'object' && typeof (e as { issuer?: unknown }).issuer === 'string')
    } catch {
      console.warn('[suite-kit] SUITE_IDPS ist kein gültiges JSON und wird ignoriert')
      return []
    }
  } else {
    entries = trimmed.split(',').filter(s => s.trim()).map(issuer => ({ issuer }))
  }

  const result: IdpConfig[] = []
  for (const entry of entries) {
    const issuer = normalizeOrigin(entry.issuer)
    if (!issuer) {
      console.warn(`[suite-kit] SUITE_IDPS: "${entry.issuer}" ist kein gültiger Origin und wird ignoriert`)
      continue
    }
    if (result.some(r => r.issuer === issuer)) continue
    result.push({
      issuer,
      label: typeof entry.label === 'string' && entry.label ? entry.label.slice(0, 100) : undefined,
      autoProvision: idpFlag(issuer, 'autoProvision', entry.autoProvision, true),
      mapAdminRole: idpFlag(issuer, 'mapAdminRole', entry.mapAdminRole, false),
      participants: idpFlag(issuer, 'participants', entry.participants, false),
      staff: idpFlag(issuer, 'staff', entry.staff, true)
    })
  }
  return result
}

/**
 * Schalter in SUITE_IDPS: nur echte Booleans. Fehlt er, gilt der Standard; alles andere ("false", 0, null …) wird mit
 * Warnung als `false` gelesen - ein Tippfehler darf nie die Kontoanlage oder Rechte einschalten.
 */
function idpFlag(issuer: string, name: string, value: unknown, fallback: boolean): boolean {
  if (value === undefined) return fallback
  if (typeof value === 'boolean') return value
  console.warn(`[suite-kit] SUITE_IDPS: ${name} für ${issuer} ist kein Boolean (${JSON.stringify(value)}) und gilt als false`)
  return false
}
