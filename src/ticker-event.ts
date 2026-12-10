// src/ticker-event.ts - Ereignisse anderer Tools für den Live-Ticker (Idee N16, ticker/docs/KONZEPT.md Abschnitt 6).
//
// Eine Quelle (Zeitplan, später Abstimmungstool und rsvp-app) meldet nach einer eigenen Aktion, was passiert ist -
// nie einen fertigen Text. Den Satz formuliert der Ticker. Nachricht im Format von `signLinkMessage`, signiert mit dem
// Secret des Tool-Paars (Zeitplan `TICKER_SECRET` / Ticker `TIMELINE_TICKER_SECRET` usw.), per POST an
// `<Ticker>/api/sources/event` (Body: die Nachricht als Text):
//
//   ticker-event { typ, aud, tickerId, source: { type, id }, ref, at, kind, data, iat, exp }
//
// `ref` ist die stabile Kennung des Ereignisses in der Quelle: Dieselbe `ref` noch einmal aktualisiert den Beitrag
// (korrigierte Zeit oder Titel), doppelt erscheint nichts. `retract` nimmt das Ereignis mit dieser `ref` zurück (z.B.
// nach „Rückgängig“ in der Quelle). `at` ist die Zeit des Ereignisses in der Quelle, nicht die des Versands.
//
// Senden über `sendTickerEvent`: 5 Sekunden Timeout, keine Wiederholung, Fehler werden geschluckt - ein langsamer
// oder fehlender Ticker hält die Quelle nie auf (Aufruf in `after()`). Der Ticker antwortet 200 (angenommen oder
// bewusst ignoriert), 400 (Daten passen nicht zur Art), 401 (ungültige Nachricht), 404 (nicht verknüpft), 409
// (unbekannte Art - Quelle ist neuer als der Ticker).
//
// Arten kommen je Phase dazu. Ein Ticker, der eine Art nicht kennt, lehnt sie mit 409 ab; eine Quelle schickt nur
// Arten, die in ihrer suite-kit-Version stehen.
import { singleLine } from '../web/text.js'
import { signLinkMessage, verifyLinkMessage } from './link-message.js'

export const TICKER_EVENT_PATH = '/api/sources/event'
export const TICKER_EVENT = 'ticker-event'
/** Wird sofort zugestellt; zwei Minuten lassen Platz für abweichende Uhren. Der Ticker nimmt höchstens zehn an. */
const TTL_SECONDS = 120
const MAX_TTL_SECONDS = 600
const SEND_TIMEOUT_MS = 5000
const ID = /^[A-Za-z0-9_-]{1,100}$/
const REF = /^[A-Za-z0-9:._-]{1,120}$/
export const TICKER_TITLE_MAX = 200
export const TICKER_TEXT_MAX = 500
export const TICKER_REASON_MAX = 200
const MINUTES_MAX = 100_000

export const TICKER_SOURCE_TYPES = ['timeline', 'assembly', 'rsvp'] as const
export type TickerSourceType = (typeof TICKER_SOURCE_TYPES)[number]

export const AGENDA_CHANGES = ['cancelled', 'deferred', 'inserted'] as const
export type AgendaChange = (typeof AGENDA_CHANGES)[number]

/** Daten je Art. Nur Titel und kurze Texte sind frei, beide einzeilig und begrenzt. */
export type TickerEventData = {
  /** Zeitplan: ein für Gäste sichtbarer Programmpunkt hat begonnen. */
  'agenda-started': { title: string }
  /** Zeitplan: ein Punkt ist beendet, mit geplanter und tatsächlicher Dauer (Minuten, ohne Beginn: null). */
  'agenda-ended': { title: string; plannedMin: number; actualMin: number | null }
  /** Zeitplan: ein Punkt entfällt, ist zurückgestellt oder wurde live eingeschoben. */
  'agenda-changed': { title: string; change: AgendaChange; reason: string | null }
  /** Zeitplan: Durchsage an Gäste und Tafel (Idee L15). */
  announcement: { text: string }
  /** Das Ereignis mit derselben `ref` zurücknehmen. */
  retract: Record<string, never>
}

export type TickerEventKind = keyof TickerEventData
export const TICKER_EVENT_KINDS: readonly TickerEventKind[] = ['agenda-started', 'agenda-ended', 'agenda-changed', 'announcement', 'retract']

/** Welche Quelle welche Arten melden darf (`retract` jede). */
export const TICKER_SOURCE_KINDS: Record<TickerSourceType, readonly TickerEventKind[]> = {
  timeline: ['agenda-started', 'agenda-ended', 'agenda-changed', 'announcement', 'retract'],
  assembly: ['retract'],
  rsvp: ['retract']
}

export type TickerEvent = {
  [K in TickerEventKind]: {
    tickerId: string
    source: { type: TickerSourceType; id: string }
    ref: string
    at: Date
    kind: K
    data: TickerEventData[K]
  }
}[TickerEventKind]

export type TickerEventResult =
  | { ok: true; event: TickerEvent }
  /** invalid: Signatur, Empfänger, Ablauf oder Rahmen kaputt (401). kind: unbekannte Art (409). data: Daten passen nicht (400). */
  | { ok: false; reason: 'invalid' | 'kind' | 'data' }

export function signTickerEvent(event: TickerEvent, audience: string, secret: string, options: { now?: Date } = {}): string {
  const fields = {
    tickerId: event.tickerId, source: { type: event.source.type, id: event.source.id }, ref: event.ref,
    at: event.at.toISOString(), kind: event.kind, data: event.data
  }
  return signLinkMessage(TICKER_EVENT, audience, fields, secret, { now: options.now, ttlSeconds: TTL_SECONDS })
}

function record(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : null
}

/** Einzeiliger Text, nicht leer, höchstens `max` Zeichen - sonst null. */
function line(value: unknown, max: number): string | null {
  if (typeof value !== 'string' || value.length > max * 4) return null
  const text = singleLine(value)
  return text && text.length <= max ? text : null
}

function minutes(value: unknown): number | null {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= MINUTES_MAX ? value : null
}

/** Daten einer Art prüfen und auf die bekannten Felder bringen (Zusätzliches fällt weg). null = passt nicht. */
export function readTickerEventData<K extends TickerEventKind>(kind: K, value: unknown): TickerEventData[K] | null {
  const data = record(value)
  if (!data) return null
  switch (kind) {
    case 'agenda-started': {
      const title = line(data.title, TICKER_TITLE_MAX)
      return title ? { title } as TickerEventData[K] : null
    }
    case 'agenda-ended': {
      const title = line(data.title, TICKER_TITLE_MAX)
      const plannedMin = minutes(data.plannedMin)
      const actualMin = data.actualMin === null ? null : minutes(data.actualMin)
      if (!title || plannedMin === null || (data.actualMin !== null && actualMin === null)) return null
      return { title, plannedMin, actualMin } as TickerEventData[K]
    }
    case 'agenda-changed': {
      const title = line(data.title, TICKER_TITLE_MAX)
      const change = data.change
      if (!title || typeof change !== 'string' || !(AGENDA_CHANGES as readonly string[]).includes(change)) return null
      const reason = data.reason === null || data.reason === undefined || data.reason === '' ? null : line(data.reason, TICKER_REASON_MAX)
      if (reason === null && data.reason !== null && data.reason !== undefined && data.reason !== '') return null
      return { title, change, reason } as TickerEventData[K]
    }
    case 'announcement': {
      const text = line(data.text, TICKER_TEXT_MAX)
      return text ? { text } as TickerEventData[K] : null
    }
    case 'retract':
      return {} as TickerEventData[K]
    default:
      return null
  }
}

/** Prüft eine Nachricht an `/api/sources/event` (im Ticker). Die Verknüpfung prüft der Ticker danach selbst. */
export function verifyTickerEvent(
  token: unknown, expect: { audience: string; secret: string | readonly (string | null | undefined)[]; now?: Date }
): TickerEventResult {
  const payload = verifyLinkMessage(token, { ...expect, typ: TICKER_EVENT, maxTtlSeconds: MAX_TTL_SECONDS })
  if (!payload) return { ok: false, reason: 'invalid' }
  const { tickerId, ref, at, kind } = payload
  const source = record(payload.source)
  if (typeof tickerId !== 'string' || !ID.test(tickerId) || typeof ref !== 'string' || !REF.test(ref)) return { ok: false, reason: 'invalid' }
  if (!source || typeof source.id !== 'string' || !ID.test(source.id)) return { ok: false, reason: 'invalid' }
  if (typeof source.type !== 'string' || !(TICKER_SOURCE_TYPES as readonly string[]).includes(source.type)) return { ok: false, reason: 'invalid' }
  if (typeof at !== 'string' || at.length > 40 || Number.isNaN(Date.parse(at))) return { ok: false, reason: 'invalid' }
  if (typeof kind !== 'string' || !(TICKER_EVENT_KINDS as readonly string[]).includes(kind)) return { ok: false, reason: 'kind' }
  const type = source.type as TickerSourceType
  if (!TICKER_SOURCE_KINDS[type].includes(kind as TickerEventKind)) return { ok: false, reason: 'kind' }
  const data = readTickerEventData(kind as TickerEventKind, payload.data)
  if (!data) return { ok: false, reason: 'data' }
  return {
    ok: true,
    event: { tickerId, source: { type, id: source.id }, ref, at: new Date(at), kind, data } as TickerEvent
  }
}

/**
 * Ereignis an einen Ticker schicken (in der Quelle, innerhalb von `after()`): höchstens 5 Sekunden, keine
 * Wiederholung, nie eine Ausnahme. Gibt den HTTP-Status zurück, null bei Netzfehler oder Timeout.
 */
export async function sendTickerEvent(
  event: TickerEvent, target: { baseUrl: string; secret: string }, options: { now?: Date; fetch?: typeof fetch } = {}
): Promise<number | null> {
  try {
    const origin = new URL(target.baseUrl).origin
    const body = signTickerEvent(event, origin, target.secret, { now: options.now })
    const response = await (options.fetch ?? fetch)(`${origin}${TICKER_EVENT_PATH}`, {
      method: 'POST', body, headers: { 'Content-Type': 'text/plain' }, signal: AbortSignal.timeout(SEND_TIMEOUT_MS), redirect: 'error', cache: 'no-store'
    })
    await response.body?.cancel().catch(() => {})
    return response.status
  } catch {
    return null
  }
}

/** Kennung eines Tickers aus seinem Link in der Verwaltung (`<Ticker>/admin/ticker/<id>/…`), nur auf `tickerOrigin`. */
export function parseTickerAdminUrl(value: string, tickerOrigin: string): string | null {
  let url: URL
  try {
    url = new URL(value.trim())
  } catch {
    return null
  }
  if (url.origin !== tickerOrigin || url.username || url.password) return null
  const [admin, ticker, id] = url.pathname.split('/').filter(Boolean)
  return admin === 'admin' && ticker === 'ticker' && typeof id === 'string' && /^[a-z0-9]{10,40}$/.test(id) ? id : null
}
