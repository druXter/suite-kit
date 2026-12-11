// src/ticker-event.ts - Ereignisse anderer Tools für den Live-Ticker (Idee N16, ticker/docs/KONZEPT.md Abschnitt 6).
//
// Eine Quelle (Zeitplan, Abstimmungstool, rsvp-app) meldet nach einer eigenen Aktion, was passiert ist -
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
const COUNT_MAX = 1_000_000

export const TICKER_SOURCE_TYPES = ['timeline', 'assembly', 'rsvp'] as const
export type TickerSourceType = (typeof TICKER_SOURCE_TYPES)[number]

export const AGENDA_CHANGES = ['cancelled', 'deferred', 'inserted'] as const
export type AgendaChange = (typeof AGENDA_CHANGES)[number]

/**
 * Ergebnis nach der Mehrheitsregel einer Sitzung. undetermined: kein Ergebnis bestimmbar (Anwesende, Mitglieder oder
 * Beschlussfähigkeit beim Schließen unbekannt).
 */
export const VOTE_OUTCOMES = ['adopted', 'rejected', 'no-quorum', 'undetermined'] as const
export type VoteOutcome = (typeof VOTE_OUTCOMES)[number]
/** Höchstens so viele Optionen hat eine Abstimmung im Ticker (Ja/Nein/Enthaltung oder eine Wahl). */
export const TICKER_OPTIONS_MAX = 25
/** Namen je Liste in einem `presence` (eine Antwort mit ihren Begleitungen, „alle einlassen“) und Länge je Name. */
export const TICKER_NAMES_MAX = 50
export const TICKER_NAME_MAX = 100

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
  /** Abstimmungstool: eine Abstimmung der Sitzung ist geöffnet. */
  'vote-opened': { title: string; secret: boolean }
  /**
   * Abstimmungstool: Ergebnis nach dem Schließen - nur Summen je Option, nie Namen (auch nicht bei namentlichen
   * Abstimmungen). `rule` ist die Mehrheitsregel als kurzer Text („einfache Mehrheit“), `outcome` das Ergebnis danach;
   * ohne Regel beide null.
   */
  'vote-closed': { title: string; options: { label: string; votes: number }[]; voters: number; rule: string | null; outcome: VoteOutcome | null }
  /** Abstimmungstool: Die Beschlussfähigkeit hat gewechselt (anwesend, nötig). */
  quorum: { present: number; required: number; met: boolean }
  /**
   * rsvp-app: ein Wechsel bei einem Termin mit „Kommen und Gehen“ - wie viele Personen kamen bzw. gingen und wie viele
   * jetzt da sind. `undo`: Der Wechsel wird zurückgenommen (falsch gescannt), `arrived`/`left` zählen dann, was wegfällt.
   * `names` nur, wenn der Termin „Namen an den Ticker“ freigibt (je Liste höchstens so viele wie gezählt), sonst null.
   * Zusammenfassen zu einem Beitrag je Zeitfenster ist Sache des Tickers.
   */
  presence: { present: number; arrived: number; left: number; undo: boolean; names: { arrived: string[]; left: string[] } | null }
  /** Das Ereignis mit derselben `ref` zurücknehmen. */
  retract: Record<string, never>
}

export type TickerEventKind = keyof TickerEventData
export const TICKER_EVENT_KINDS: readonly TickerEventKind[] = [
  'agenda-started', 'agenda-ended', 'agenda-changed', 'announcement', 'vote-opened', 'vote-closed', 'quorum', 'presence', 'retract'
]

/** Welche Quelle welche Arten melden darf (`retract` jede). */
export const TICKER_SOURCE_KINDS: Record<TickerSourceType, readonly TickerEventKind[]> = {
  timeline: ['agenda-started', 'agenda-ended', 'agenda-changed', 'announcement', 'retract'],
  assembly: ['vote-opened', 'vote-closed', 'quorum', 'retract'],
  rsvp: ['presence', 'retract']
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
  return count(value, MINUTES_MAX)
}

/** Ganze Zahl von 0 bis `max` - sonst null. */
function count(value: unknown, max = COUNT_MAX): number | null {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= max ? value : null
}

/** Leer oder fehlend = null, sonst einzeiliger Text bis `max`; undefined = ungültig. */
function optionalLine(value: unknown, max: number): string | null | undefined {
  if (value === null || value === undefined || value === '') return null
  return line(value, max) ?? undefined
}

/** Namensliste: einzeilig, nicht leer, höchstens `max` Einträge - sonst null. */
function names(value: unknown, max: number): string[] | null {
  if (!Array.isArray(value) || value.length > Math.min(max, TICKER_NAMES_MAX)) return null
  const list: string[] = []
  for (const raw of value) {
    const name = line(raw, TICKER_NAME_MAX)
    if (!name) return null
    list.push(name)
  }
  return list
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
      const reason = optionalLine(data.reason, TICKER_REASON_MAX)
      if (reason === undefined) return null
      return { title, change, reason } as TickerEventData[K]
    }
    case 'announcement': {
      const text = line(data.text, TICKER_TEXT_MAX)
      return text ? { text } as TickerEventData[K] : null
    }
    case 'vote-opened': {
      const title = line(data.title, TICKER_TITLE_MAX)
      return title && typeof data.secret === 'boolean' ? { title, secret: data.secret } as TickerEventData[K] : null
    }
    case 'vote-closed': {
      const title = line(data.title, TICKER_TITLE_MAX)
      const voters = count(data.voters)
      const rule = optionalLine(data.rule, TICKER_REASON_MAX)
      const outcome = data.outcome === null || data.outcome === undefined ? null
        : typeof data.outcome === 'string' && (VOTE_OUTCOMES as readonly string[]).includes(data.outcome) ? data.outcome as VoteOutcome : undefined
      if (!title || voters === null || rule === undefined || outcome === undefined || (outcome !== null && rule === null)) return null
      if (!Array.isArray(data.options) || data.options.length === 0 || data.options.length > TICKER_OPTIONS_MAX) return null
      const options: { label: string; votes: number }[] = []
      for (const raw of data.options) {
        const option = record(raw)
        const label = option ? line(option.label, TICKER_TITLE_MAX) : null
        const votes = option ? count(option.votes) : null
        if (!label || votes === null) return null
        options.push({ label, votes })
      }
      return { title, options, voters, rule, outcome } as TickerEventData[K]
    }
    case 'quorum': {
      const present = count(data.present)
      const required = count(data.required)
      if (present === null || required === null || required === 0 || typeof data.met !== 'boolean') return null
      return { present, required, met: data.met } as TickerEventData[K]
    }
    case 'presence': {
      const present = count(data.present)
      const arrived = count(data.arrived)
      const left = count(data.left)
      if (present === null || arrived === null || left === null || typeof data.undo !== 'boolean') return null
      let list: { arrived: string[]; left: string[] } | null = null
      if (data.names !== null && data.names !== undefined) {
        const raw = record(data.names)
        const arrivedNames = raw ? names(raw.arrived, arrived) : null
        const leftNames = raw ? names(raw.left, left) : null
        if (!arrivedNames || !leftNames) return null
        list = { arrived: arrivedNames, left: leftNames }
      }
      return { present, arrived, left, undo: data.undo, names: list } as TickerEventData[K]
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
