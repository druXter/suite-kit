// src/answer.ts
import { lifetime, requireClaim, signCompact, verifySigned, type VerifyFailure } from './assertion.js'
import type { Signer } from './keys.js'
import { singleLine } from '../web/text.js'
import { readLimitedText } from '../web/body.js'

/**
 * Antworten für Teilnehmende (Idee N17): Der Anbieter der Teilnehmendenkonten (Konto) holt bei einem Tool das Formular zu
 * einem Eintrag der Übersicht (`answer`, overview.ts) und schickt die ausgefüllte Antwort zurück - etwa die Zusage zu
 * einem Termin aus der Android-App. Das Tool beschreibt sein Formular selbst, Anbieter und App kennen nur die Feldarten.
 *
 * - Anfrage: kompaktes JWS wie bei der Übersicht, EIGENER `typ`, höchstens 60 Sekunden gültig. `sub` ist die paarweise
 *   Kennung, `item` der Eintrag, `action` „form“ oder „submit“. Die Angaben stehen in `values` und sind mit signiert.
 *   Eine Übersichts-Anfrage kann so nie als Antwort durchgehen.
 * - Der feste `nonce` schützt nicht vor Wiederholung: Wer die Anfrage mitlesen könnte (sie geht nur von Server zu Server
 *   über TLS), könnte dieselbe Antwort binnen 60 Sekunden noch einmal setzen, aber keine andere.
 * - Welche Einträge eine Person beantworten darf, prüft allein das Tool, bei jeder Anfrage neu.
 *
 * Endpunkt beim Tool: POST /api/suite/answer, Body = Anfrage (text/plain).
 */

export const ANSWER_REQUEST_TYP = 'suite-answer-request+v1'
export const ANSWER_NONCE = 'answer'
export const ANSWER_PATH = '/api/suite/answer'
/** So lang darf eine Anfrage höchstens sein (Tool: readLimitedText). */
export const MAX_ANSWER_REQUEST = 60_000
export const ANSWER_LIMITS = {
  fields: 60, options: 60, rows: 20, values: 100, id: 64, label: 500, hint: 1000, text: 2000, value: 200, title: 120, detail: 500, url: 500
} as const

const ID = /^[A-Za-z0-9_-]{1,64}$/
/** Ortszeit in Berlin wie in einem datetime-local-Feld, auf die Minute. */
const LOCAL_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/

export function isAnswerId(value: unknown): value is string {
  return typeof value === 'string' && ID.test(value)
}

export type AnswerOption = { value: string; label: string; hint?: string; disabled?: true }
/** Das Feld erscheint nur, wenn das andere (in derselben Ebene) einen dieser Werte hat. */
export type AnswerCondition = { field: string; in: string[] }
type FieldBase = { id: string; label: string; hint?: string; when?: AnswerCondition }

/** Felder, die auch in einer Gruppe stehen dürfen. */
export type AnswerSimpleField = FieldBase & (
  /** Nur Text zum Lesen, `label` ist der Text */
  | { type: 'info' }
  | { type: 'text'; value?: string; required?: true; multiline?: true; maxLength: number }
  /** Genau eine Auswahl */
  | { type: 'choice'; value?: string; required?: true; options: AnswerOption[] }
  /** Beliebig viele, auch ein einzelnes Häkchen */
  | { type: 'checks'; value?: string[]; options: AnswerOption[] }
  /** Volle Stunde oder Minute als Ortszeit in Berlin („2027-05-30T18:00“) */
  | { type: 'datetime'; value?: string; required?: true; min?: string; max?: string }
)
/** Wiederholbare Zeilen, etwa Begleitungen. */
export type AnswerGroupField = FieldBase & { type: 'group'; max: number; addLabel: string; fields: AnswerSimpleField[]; value?: AnswerRow[] }
export type AnswerField = AnswerSimpleField | AnswerGroupField

export type AnswerRow = Record<string, string | string[]>
export type AnswerValues = Record<string, string | string[] | AnswerRow[]>

export type AnswerForm = {
  version: 1
  title: string
  detail?: string
  /** Zeitpunkt (ISO 8601 mit Zeitzone) */
  at?: string
  /** Dieselbe Seite im Browser */
  url: string
  submitLabel: string
  fields: AnswerField[]
}

export type AnswerResult =
  | { version: 1; ok: true; title: string; detail?: string; link?: { label: string; url: string } }
  /** Etwas, das die Person selbst beheben kann */
  | { version: 1; ok: false; error: string }

export type AnswerRequest = { action: 'form'; item: string } | { action: 'submit'; item: string; values: AnswerValues }
export type AnswerClaims = { iss: string; aud: string; sub: string; iat: number; exp: number } & AnswerRequest

/** Anfrage ausstellen (Anbieter). Wirft bei ungültigem Eintrag oder zu langen Angaben. */
export function issueAnswerRequest(
  signer: Signer,
  input: { issuer: string; audience: string; subject: string } & AnswerRequest,
  opts: { ttlSeconds?: number; now?: number } = {}
): string {
  if (!isAnswerId(input.item)) throw new Error('Anfrage nicht ausgestellt: item ist ungültig')
  const token = signCompact(signer, ANSWER_REQUEST_TYP, {
    iss: requireClaim(input.issuer, 'iss'),
    aud: requireClaim(input.audience, 'aud'),
    sub: requireClaim(input.subject, 'sub'),
    nonce: ANSWER_NONCE,
    action: input.action,
    item: input.item,
    ...(input.action === 'submit' ? { values: input.values } : {}),
    ...lifetime({ ttlSeconds: Math.min(opts.ttlSeconds ?? 60, 60), now: opts.now })
  })
  if (token.length > MAX_ANSWER_REQUEST) throw new Error('Anfrage nicht ausgestellt: Angaben zu lang')
  return token
}

export type AnswerVerifyResult = { ok: true; claims: AnswerClaims } | { ok: false; reason: VerifyFailure }

/** Anfrage prüfen (Tool). `values` hat danach die richtige Form, den Inhalt prüft checkAnswer gegen das Formular. */
export function verifyAnswerRequest(
  token: string,
  expect: { issuer: string; audience: string; keys: { kid: string; publicKey: string }[]; now?: number }
): AnswerVerifyResult {
  const result = verifySigned(token, ANSWER_REQUEST_TYP, { ...expect, nonce: ANSWER_NONCE }, ({ action, item, values, name, email, role }) =>
    name === undefined && email === undefined && role === undefined && isAnswerId(item) &&
    (action === 'form' ? values === undefined : action === 'submit' && parseAnswerValues(values) !== null)
  )
  if (!result.ok) return result
  const { iss, aud, sub, item } = result.payload as Record<string, string>
  const base = { iss, aud, sub, item, iat: result.iat, exp: result.exp }
  return {
    ok: true,
    claims: result.payload.action === 'form' ? { ...base, action: 'form' } : { ...base, action: 'submit', values: parseAnswerValues(result.payload.values)! }
  }
}

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)
const isText = (value: unknown, max: number = ANSWER_LIMITS.text): value is string => typeof value === 'string' && value.length <= max
const isTexts = (value: unknown): value is string[] => Array.isArray(value) && value.length <= ANSWER_LIMITS.options && value.every(v => isText(v, ANSWER_LIMITS.value))

function parseRow(value: unknown): AnswerRow | null {
  if (!isObject(value)) return null
  const entries = Object.entries(value)
  if (entries.length > ANSWER_LIMITS.values || !entries.every(([id, v]) => isAnswerId(id) && id !== '__proto__' && (isText(v) || isTexts(v)))) return null
  return Object.fromEntries(entries) as AnswerRow
}

/** Angaben aus beliebigem JSON: nur Texte, Listen von Texten und Zeilen daraus. null, wenn irgendetwas nicht passt. */
export function parseAnswerValues(value: unknown): AnswerValues | null {
  if (!isObject(value)) return null
  const entries = Object.entries(value)
  if (entries.length > ANSWER_LIMITS.values) return null
  const values: [string, AnswerValues[string]][] = []
  for (const [id, raw] of entries) {
    if (!isAnswerId(id) || id === '__proto__') return null
    if (isText(raw) || isTexts(raw)) values.push([id, raw])
    else if (Array.isArray(raw) && raw.length <= ANSWER_LIMITS.rows) {
      const rows = raw.map(parseRow)
      if (rows.some(row => row === null)) return null
      values.push([id, rows as AnswerRow[]])
    } else return null
  }
  return Object.fromEntries(values)
}

/** Ist das Feld bei diesen Angaben sichtbar? Ein Feld, dessen Bedingung an einem unsichtbaren hängt, ist es auch nicht. */
export function isFieldVisible(field: FieldBase, fields: readonly FieldBase[], values: Record<string, unknown>, depth = 0): boolean {
  if (!field.when) return true
  const parent = fields.find(f => f.id === field.when!.field)
  const value = values[field.when.field]
  return depth < 5 && !!parent && typeof value === 'string' && field.when.in.includes(value) && isFieldVisible(parent, fields, values, depth + 1)
}

/**
 * Angaben gegen das AKTUELLE Formular prüfen (Tool): nur sichtbare Felder, nur vorhandene und wählbare Optionen,
 * Pflichtfelder, Längen. Unbekanntes und Unsichtbares fällt weg. Fehler als Text für die Person.
 */
export function checkAnswer(form: Pick<AnswerForm, 'fields'>, values: AnswerValues): { ok: true; values: AnswerValues } | { ok: false; error: string } {
  const result: AnswerValues = {}
  for (const field of form.fields) {
    if (!isFieldVisible(field, form.fields, values)) continue
    const raw = Object.hasOwn(values, field.id) ? values[field.id] : undefined
    if (field.type !== 'group') {
      const checked = checkSimple(field, raw as string | string[] | undefined)
      if ('error' in checked) return { ok: false, error: checked.error }
      if (checked.value !== undefined) result[field.id] = checked.value
      continue
    }
    const rows = Array.isArray(raw) ? raw.filter(isObject) as AnswerRow[] : []
    if (rows.length > field.max) return { ok: false, error: `${field.label}: höchstens ${field.max}.` }
    const checkedRows: AnswerRow[] = []
    for (const [index, row] of rows.entries()) {
      const out: AnswerRow = {}
      for (const sub of field.fields) {
        if (!isFieldVisible(sub, field.fields, row)) continue
        const checked = checkSimple(sub, Object.hasOwn(row, sub.id) ? row[sub.id] : undefined)
        if ('error' in checked) return { ok: false, error: `${field.label}, Nr. ${index + 1}: ${checked.error}` }
        if (checked.value !== undefined) out[sub.id] = checked.value
      }
      checkedRows.push(out)
    }
    result[field.id] = checkedRows
  }
  return { ok: true, values: result }
}

function checkSimple(field: AnswerSimpleField, raw: string | string[] | undefined): { value?: string | string[] } | { error: string } {
  const missing = { error: `Bitte ausfüllen: ${field.label}` }
  switch (field.type) {
    case 'info': return {}
    case 'text': {
      const value = typeof raw === 'string' ? (field.multiline ? raw.replace(/\r\n?/g, '\n').trim() : singleLine(raw)) : ''
      if (!value && field.required) return missing
      return value.length > field.maxLength ? { error: `${field.label}: höchstens ${field.maxLength} Zeichen.` } : { value }
    }
    case 'choice': {
      if (typeof raw !== 'string' || !raw) return field.required ? missing : {}
      const option = field.options.find(o => o.value === raw)
      return option && !option.disabled ? { value: raw } : { error: `Diese Auswahl gibt es nicht mehr: ${field.label}` }
    }
    case 'checks': {
      const wanted = Array.isArray(raw) ? raw : []
      const valid = field.options.filter(o => wanted.includes(o.value))
      return valid.length === new Set(wanted).size && valid.every(o => !o.disabled) ? { value: valid.map(o => o.value) } : { error: `Diese Auswahl gibt es nicht mehr: ${field.label}` }
    }
    case 'datetime': {
      if (typeof raw !== 'string' || !raw) return field.required ? missing : {}
      if (!LOCAL_TIME.test(raw)) return { error: `Kein gültiger Zeitpunkt: ${field.label}` }
      return (field.min && raw < field.min) || (field.max && raw > field.max) ? { error: `Dieser Zeitpunkt geht nicht: ${field.label}` } : { value: raw }
    }
  }
}

// --- Prüfung beim Anbieter ---

const line = (value: unknown, max: number): string | null => (typeof value === 'string' && singleLine(value) ? singleLine(value).slice(0, max) : null)

function originUrl(value: unknown, toolOrigin: string): string | null {
  if (!isText(value, ANSWER_LIMITS.url) || !URL.canParse(value)) return null
  const url = new URL(value)
  return url.origin === toolOrigin ? url.href : null
}

function parseOptions(value: unknown): AnswerOption[] | null {
  if (!Array.isArray(value) || value.length > ANSWER_LIMITS.options) return null
  const options: AnswerOption[] = []
  for (const raw of value) {
    if (!isObject(raw) || !isText(raw.value, ANSWER_LIMITS.value) || !raw.value) return null
    const label = line(raw.label, ANSWER_LIMITS.label)
    const hint = line(raw.hint, ANSWER_LIMITS.hint)
    if (!label) return null
    options.push({ value: raw.value, label, ...(hint ? { hint } : {}), ...(raw.disabled === true ? { disabled: true as const } : {}) })
  }
  return options
}

function parseField(raw: unknown, nested: boolean): AnswerField | null {
  if (!isObject(raw) || !isAnswerId(raw.id) || raw.id === '__proto__') return null
  const label = line(raw.label, ANSWER_LIMITS.label)
  if (!label) return null
  const hint = line(raw.hint, ANSWER_LIMITS.hint)
  let when: AnswerCondition | undefined
  if (raw.when !== undefined) {
    if (!isObject(raw.when) || !isAnswerId(raw.when.field) || !isTexts(raw.when.in)) return null
    when = { field: raw.when.field, in: raw.when.in }
  }
  const base = { id: raw.id, label, ...(hint ? { hint } : {}), ...(when ? { when } : {}) }
  const required = raw.required === true ? { required: true as const } : {}
  const isCount = (value: unknown, max: number): value is number => Number.isInteger(value) && (value as number) >= 0 && (value as number) <= max
  switch (raw.type) {
    case 'info': return { ...base, type: 'info' }
    case 'text':
      if (!isCount(raw.maxLength, ANSWER_LIMITS.text)) return null
      return { ...base, type: 'text', maxLength: raw.maxLength, ...required, ...(raw.multiline === true ? { multiline: true as const } : {}), ...(isText(raw.value) ? { value: raw.value } : {}) }
    case 'choice':
    case 'checks': {
      const options = parseOptions(raw.options)
      if (!options) return null
      return raw.type === 'choice'
        ? { ...base, type: 'choice', options, ...required, ...(isText(raw.value, ANSWER_LIMITS.value) ? { value: raw.value } : {}) }
        : { ...base, type: 'checks', options, ...(isTexts(raw.value) ? { value: raw.value } : {}) }
    }
    case 'datetime': {
      const time = (key: 'value' | 'min' | 'max') => (typeof raw[key] === 'string' && LOCAL_TIME.test(raw[key]) ? { [key]: raw[key] } : {})
      return { ...base, type: 'datetime', ...required, ...time('value'), ...time('min'), ...time('max') }
    }
    case 'group': {
      const addLabel = line(raw.addLabel, ANSWER_LIMITS.label)
      const fields = nested ? null : parseFields(raw.fields, true)
      if (!fields || !addLabel || !isCount(raw.max, ANSWER_LIMITS.rows)) return null
      const rows = Array.isArray(raw.value) ? raw.value.slice(0, ANSWER_LIMITS.rows).map(parseRow).filter(row => row !== null) : []
      return { ...base, type: 'group', max: raw.max, addLabel, fields: fields as AnswerSimpleField[], value: rows }
    }
    default: return null
  }
}

function parseFields(value: unknown, nested: boolean): AnswerField[] | null {
  if (!Array.isArray(value) || value.length > ANSWER_LIMITS.fields) return null
  const fields = value.map(raw => parseField(raw, nested))
  return fields.some(f => f === null) || new Set(fields.map(f => f!.id)).size !== fields.length ? null : fields as AnswerField[]
}

/**
 * Formular eines Tools prüfen (Anbieter). Anders als bei der Übersicht fällt nichts einzeln weg: Mit einem unbekannten
 * oder kaputten Feld ist das ganze Formular null, sonst fehlte der Person unbemerkt eine Frage. Dann bleibt der Browser.
 */
export function parseAnswerForm(value: unknown, toolOrigin: string): AnswerForm | null {
  if (!isObject(value) || value.version !== 1) return null
  const title = line(value.title, ANSWER_LIMITS.title)
  const url = originUrl(value.url, toolOrigin)
  const submitLabel = line(value.submitLabel, 60)
  const fields = parseFields(value.fields, false)
  if (!title || !url || !submitLabel || !fields) return null
  const detail = line(value.detail, ANSWER_LIMITS.detail)
  const at = typeof value.at === 'string' && /(Z|[+-]\d{2}:\d{2})$/.test(value.at) && !Number.isNaN(Date.parse(value.at)) ? new Date(value.at).toISOString() : null
  return { version: 1, title, ...(detail ? { detail } : {}), ...(at ? { at } : {}), url, submitLabel, fields }
}

export function parseAnswerResult(value: unknown, toolOrigin: string): AnswerResult | null {
  if (!isObject(value) || value.version !== 1) return null
  if (value.ok === false) {
    const error = line(value.error, ANSWER_LIMITS.detail)
    return error ? { version: 1, ok: false, error } : null
  }
  const title = line(value.title, ANSWER_LIMITS.title)
  if (value.ok !== true || !title) return null
  const detail = line(value.detail, ANSWER_LIMITS.detail)
  const label = isObject(value.link) ? line(value.link.label, 60) : null
  const url = isObject(value.link) ? originUrl(value.link.url, toolOrigin) : null
  return { version: 1, ok: true, title, ...(detail ? { detail } : {}), ...(label && url ? { link: { label, url } } : {}) }
}

/**
 * Warum es kein Ergebnis gibt. `gone`: Den Eintrag gibt es für die Person nicht (mehr) oder das Tool kann keine Antworten.
 * `failed`: keine brauchbare Reaktion - beim Absenden kann die Antwort trotzdem angekommen sein.
 */
export type AnswerFailure = 'gone' | 'failed'

async function post<T>(toolOrigin: string, request: string, timeoutMs: number, parse: (value: unknown) => T | null): Promise<T | AnswerFailure> {
  try {
    const response = await fetch(`${toolOrigin}${ANSWER_PATH}`, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body: request,
      redirect: 'error',
      cache: 'no-store',
      signal: AbortSignal.timeout(timeoutMs)
    })
    if (response.status === 404) return 'gone'
    if (!response.ok) return 'failed'
    const body = await readLimitedText(response, 150_000)
    return (body === null ? null : parse(JSON.parse(body))) ?? 'failed'
  } catch {
    return 'failed'
  }
}

export function fetchAnswerForm(toolOrigin: string, request: string, opts: { timeoutMs?: number } = {}): Promise<AnswerForm | AnswerFailure> {
  return post(toolOrigin, request, opts.timeoutMs ?? 5000, value => parseAnswerForm(value, toolOrigin))
}

/** Länger Zeit als bei allem anderen: Das Tool verschickt vor der Antwort oft noch Mails. */
export function submitAnswer(toolOrigin: string, request: string, opts: { timeoutMs?: number } = {}): Promise<AnswerResult | AnswerFailure> {
  return post(toolOrigin, request, opts.timeoutMs ?? 20_000, value => parseAnswerResult(value, toolOrigin))
}
