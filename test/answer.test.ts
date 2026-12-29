// test/answer.test.ts
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { test } from 'node:test'
import {
  checkAnswer, fetchAnswerForm, issueAnswerRequest, MAX_ANSWER_REQUEST, parseAnswerForm, parseAnswerResult, parseAnswerValues, submitAnswer, verifyAnswerRequest,
  type AnswerField, type AnswerForm, type AnswerValues
} from '../src/answer.js'
import { generateKeyPair, loadSigner } from '../src/keys.js'
import { buildOverviewResponse, issueOverviewRequest, parseOverviewResponse, verifyOverviewRequest } from '../src/overview.js'

const ISSUER = 'https://konto.example.de'
const TOOL = 'https://rsvp.example.de'
const NOW = 1_800_000_000
const signer = loadSigner(generateKeyPair().privateKey)
const expect = { issuer: ISSUER, audience: TOOL, keys: [{ kid: signer.kid, publicKey: signer.publicKey }], now: NOW }
const who = { issuer: ISSUER, audience: TOOL, subject: 'paarweise-1' }

const FIELDS: AnswerField[] = [
  { id: 'answer', type: 'choice', label: 'Bist du dabei?', required: true, options: [{ value: 'yes', label: 'Ja' }, { value: 'no', label: 'Nein' }] },
  { id: 'hinweis', type: 'info', label: 'Nur zum Lesen' },
  { id: 'diet', type: 'choice', label: 'Essen', required: true, when: { field: 'answer', in: ['yes'] }, options: [{ value: 'Vegan', label: 'Vegan' }, { value: 'Fisch', label: 'Fisch', disabled: true }] },
  { id: 'note', type: 'text', label: 'Anmerkung', multiline: true, maxLength: 10, when: { field: 'answer', in: ['yes'] } },
  { id: 'bring', type: 'checks', label: 'Mitbringen', when: { field: 'answer', in: ['yes'] }, options: [{ value: 'a', label: 'Salat' }, { value: 'b', label: 'Brot' }] },
  { id: 'remind', type: 'datetime', label: 'Erinnern', min: '2027-01-01T10:00', max: '2027-01-05T10:00' },
  {
    id: 'people', type: 'group', label: 'Begleitungen', max: 2, addLabel: 'Hinzufügen', when: { field: 'answer', in: ['yes'] },
    fields: [
      { id: 'name', type: 'text', label: 'Name', required: true, maxLength: 20 },
      { id: 'age', type: 'choice', label: 'Alter', required: true, options: [{ value: 'ADULT', label: 'Erwachsen' }, { value: 'CHILD', label: 'Kind' }] },
      { id: 'alcohol', type: 'choice', label: 'Alkohol', required: true, when: { field: 'age', in: ['ADULT'] }, options: [{ value: 'true', label: 'Ja' }, { value: 'false', label: 'Nein' }] }
    ]
  }
]
const FORM: AnswerForm = { version: 1, title: 'Sommerfest', url: `${TOOL}/fest`, submitLabel: 'Absenden', at: '2027-06-18T16:00:00.000Z', fields: FIELDS }

test('Anfrage: Hin- und Rückweg, höchstens 60 Sekunden, mit keiner anderen Art verwechselbar', () => {
  const form = issueAnswerRequest(signer, { ...who, action: 'form', item: 'evt1' }, { now: NOW, ttlSeconds: 600 })
  assert.deepEqual(verifyAnswerRequest(form, expect), { ok: true, claims: { iss: ISSUER, aud: TOOL, sub: 'paarweise-1', item: 'evt1', action: 'form', iat: NOW, exp: NOW + 60 } })
  const values: AnswerValues = { answer: 'yes', bring: ['a'], people: [{ name: 'Ben', age: 'CHILD' }] }
  const submit = verifyAnswerRequest(issueAnswerRequest(signer, { ...who, action: 'submit', item: 'evt1', values }, { now: NOW }), expect)
  assert.deepEqual(submit.ok && submit.claims.action === 'submit' && submit.claims.values, values)

  const overview = issueOverviewRequest(signer, who, { now: NOW })
  assert.deepEqual(verifyAnswerRequest(overview, expect), { ok: false, reason: 'unsupported-header' })
  assert.deepEqual(verifyOverviewRequest(form, expect), { ok: false, reason: 'unsupported-header' })
  assert.deepEqual(verifyAnswerRequest(form, { ...expect, audience: 'https://x.example' }), { ok: false, reason: 'wrong-audience' })
  assert.deepEqual(verifyAnswerRequest(form, { ...expect, now: NOW + 120 }), { ok: false, reason: 'expired' })

  // Angaben sind mit signiert
  const [head, body, signature] = issueAnswerRequest(signer, { ...who, action: 'submit', item: 'evt1', values: { answer: 'no' } }, { now: NOW }).split('.')
  const forged = Buffer.from(Buffer.from(body, 'base64url').toString().replace('"no"', '"yes"')).toString('base64url')
  assert.deepEqual(verifyAnswerRequest(`${head}.${forged}.${signature}`, expect), { ok: false, reason: 'bad-signature' })

  assert.throws(() => issueAnswerRequest(signer, { ...who, action: 'form', item: '../x' }))
  assert.throws(() => issueAnswerRequest(signer, { ...who, action: 'submit', item: 'e', values: { a: 'x'.repeat(MAX_ANSWER_REQUEST) } }))
})

test('Angaben: nur Texte, Listen und Zeilen', () => {
  assert.deepEqual(parseAnswerValues({ a: 'x', b: [], c: [{ d: 'e', f: ['g'] }] }), { a: 'x', b: [], c: [{ d: 'e', f: ['g'] }] })
  for (const bad of [null, [], 'x', { a: 1 }, { a: null }, { a: { b: 'c' } }, { 'a b': 'x' }, { a: [['x']] }, { a: [{ b: [{ c: 'd' }] }] }, { a: ['x', { b: 'c' }] }, JSON.parse('{"__proto__":"x"}'), { a: 'x'.repeat(2001) }, { a: Array(21).fill({}) }]) {
    assert.equal(parseAnswerValues(bad), null, JSON.stringify(bad)?.slice(0, 60))
  }
})

test('checkAnswer: Pflicht, Bedingungen, Optionen, Längen, Zeilen', () => {
  const error = (values: AnswerValues) => { const r = checkAnswer(FORM, values); return r.ok ? null : r.error }
  // Bei einer Absage zählt nur, was dann sichtbar ist - auch wenn mehr geschickt wird.
  assert.deepEqual(checkAnswer(FORM, { answer: 'no', diet: 'Vegan', people: [{ name: 'X', age: 'ADULT' }], fremd: 'x' }), { ok: true, values: { answer: 'no' } })
  assert.deepEqual(
    checkAnswer(FORM, { answer: 'yes', diet: 'Vegan', note: ' a\r\nb ', bring: ['b', 'a'], people: [{ name: ' Ben ', age: 'CHILD', alcohol: 'true' }] }),
    { ok: true, values: { answer: 'yes', diet: 'Vegan', note: 'a\nb', bring: ['a', 'b'], people: [{ name: 'Ben', age: 'CHILD' }] } }
  )
  assert.equal(error({}), 'Bitte ausfüllen: Bist du dabei?')
  assert.equal(error({ answer: 'vielleicht' }), 'Diese Auswahl gibt es nicht mehr: Bist du dabei?')
  assert.equal(error({ answer: 'yes' }), 'Bitte ausfüllen: Essen')
  assert.equal(error({ answer: 'yes', diet: 'Fisch' }), 'Diese Auswahl gibt es nicht mehr: Essen')
  assert.equal(error({ answer: 'yes', diet: 'Vegan', note: 'x'.repeat(11) }), 'Anmerkung: höchstens 10 Zeichen.')
  assert.equal(error({ answer: 'yes', diet: 'Vegan', bring: ['c'] }), 'Diese Auswahl gibt es nicht mehr: Mitbringen')
  assert.equal(error({ answer: 'no', remind: '2027-01-06T10:00' }), 'Dieser Zeitpunkt geht nicht: Erinnern')
  assert.equal(error({ answer: 'no', remind: 'morgen' }), 'Kein gültiger Zeitpunkt: Erinnern')
  const guest = { name: 'Eva', age: 'ADULT', alcohol: 'false' }
  assert.equal(error({ answer: 'yes', diet: 'Vegan', people: [guest, { name: 'Ben', age: 'ADULT' }] }), 'Begleitungen, Nr. 2: Bitte ausfüllen: Alkohol')
  assert.equal(error({ answer: 'yes', diet: 'Vegan', people: [guest, guest, guest] }), 'Begleitungen: höchstens 2.')
})

test('Formular beim Anbieter: alles oder nichts, Links nur ins Tool', () => {
  const parsed = parseAnswerForm(JSON.parse(JSON.stringify(FORM)), TOOL)
  assert.deepEqual(parsed, { ...FORM, fields: FIELDS.map(f => (f.type === 'group' ? { ...f, value: [] } : f)) })
  const withField = (field: unknown) => parseAnswerForm({ ...FORM, fields: [...FIELDS, field] }, TOOL)
  for (const bad of [{ id: 'neu', type: 'karte', label: 'Karte' }, { id: 'answer', type: 'info', label: 'doppelt' }, { id: 'x', type: 'text', label: 'ohne Länge' }, { id: 'x', type: 'group', label: 'g', addLabel: 'a', max: 1, fields: [FIELDS[6]] }, null]) {
    assert.equal(withField(bad), null)
  }
  assert.equal(parseAnswerForm({ ...FORM, url: 'https://boese.example/fest' }, TOOL), null)
  assert.equal(parseAnswerForm({ ...FORM, version: 2 }, TOOL), null)
  assert.deepEqual(parseAnswerResult({ version: 1, ok: true, title: 'Danke', link: { label: 'Mehr', url: 'https://boese.example' } }, TOOL), { version: 1, ok: true, title: 'Danke' })
  assert.deepEqual(parseAnswerResult({ version: 1, ok: false, error: 'Zu spät' }, TOOL), { version: 1, ok: false, error: 'Zu spät' })
  assert.equal(parseAnswerResult({ version: 1, ok: 'ja', title: 'Danke' }, TOOL), null)
})

test('Übersicht: answer kommt durch, Unsinn fällt weg', () => {
  const items = [{ title: 'a', url: `${TOOL}/a`, answer: 'evt_1' }, { title: 'b', url: `${TOOL}/b`, answer: '../b' }]
  for (const list of [parseOverviewResponse({ version: 1, items }, TOOL), buildOverviewResponse(items).items]) {
    assert.deepEqual(list, [{ title: 'a', url: `${TOOL}/a`, answer: 'evt_1' }, { title: 'b', url: `${TOOL}/b` }])
  }
})

test('Abruf: 404 heißt weg, alles andere Unbrauchbare fehlgeschlagen, keine Weiterleitung', async () => {
  let reply: { status: number; body: string; location?: string } = { status: 200, body: '' }
  const server = createServer((_request, response) => response.writeHead(reply.status, reply.location ? { location: reply.location } : {}).end(reply.body)).listen(0, '127.0.0.1')
  await new Promise(resolve => server.once('listening', resolve))
  const origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
  try {
    reply = { status: 200, body: JSON.stringify({ ...FORM, url: `${origin}/fest` }) }
    const form = await fetchAnswerForm(origin, 'x')
    assert.equal(typeof form === 'object' && form.title, 'Sommerfest')
    reply = { status: 404, body: '' }
    assert.equal(await fetchAnswerForm(origin, 'x'), 'gone')
    for (const bad of [{ status: 500, body: '' }, { status: 200, body: '<html>' }, { status: 302, body: '', location: '/woanders' }]) {
      reply = bad
      assert.equal(await submitAnswer(origin, 'x'), 'failed')
    }
    reply = { status: 200, body: '{"version":1,"ok":false,"error":"Zu spät"}' }
    assert.deepEqual(await submitAnswer(origin, 'x'), { version: 1, ok: false, error: 'Zu spät' })
  } finally {
    server.close()
  }
})
