// test/overview.test.ts
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { test } from 'node:test'
import { b64uDecode } from '../src/base64url.js'
import { issueLoginAssertion } from '../src/assertion.js'
import { issueParticipantAssertion } from '../src/participant.js'
import {
  buildOverviewResponse, fetchOverview, issueOverviewRequest, MAX_OVERVIEW_ITEMS, MAX_OVERVIEW_LINKS, OVERVIEW_REQUEST_TYP, parseOverviewResponse, verifyOverviewRequest
} from '../src/overview.js'
import { generateKeyPair, loadSigner } from '../src/keys.js'

const ISSUER = 'https://rsvp.example.de'
const TOOL = 'https://haushaltsbuch.example.de'
const NOW = 1_800_000_000
const signer = loadSigner(generateKeyPair().privateKey)
const keys = [{ kid: signer.kid, publicKey: signer.publicKey }]
const expect = (over: Partial<Parameters<typeof verifyOverviewRequest>[1]> = {}) => ({ issuer: ISSUER, audience: TOOL, keys, now: NOW, ...over })

test('Anfrage: eigener typ, nur iss, aud, sub und Zeiten, höchstens 60 Sekunden', () => {
  const token = issueOverviewRequest(signer, { issuer: ISSUER, audience: TOOL, subject: 'paarweise-1' }, { now: NOW, ttlSeconds: 600 })
  const header = JSON.parse(b64uDecode(token.split('.')[0])!.toString())
  assert.equal(header.typ, OVERVIEW_REQUEST_TYP)
  const payload = JSON.parse(b64uDecode(token.split('.')[1])!.toString())
  assert.deepEqual(Object.keys(payload).sort(), ['aud', 'exp', 'iat', 'iss', 'nonce', 'sub'])
  assert.equal(payload.exp - payload.iat, 60)
  assert.deepEqual(verifyOverviewRequest(token, expect()), { ok: true, claims: { iss: ISSUER, aud: TOOL, sub: 'paarweise-1', iat: NOW, exp: NOW + 60 } })
})

test('Anfrage: falscher Empfänger, Anbieter, Schlüssel, abgelaufen - und nie mit einer Bestätigung verwechselbar', () => {
  const token = issueOverviewRequest(signer, { issuer: ISSUER, audience: TOOL, subject: 'paarweise-1' }, { now: NOW })
  assert.deepEqual(verifyOverviewRequest(token, expect({ audience: 'https://wichteln.example.de' })), { ok: false, reason: 'wrong-audience' })
  assert.deepEqual(verifyOverviewRequest(token, expect({ issuer: 'https://boese.example' })), { ok: false, reason: 'wrong-issuer' })
  const other = loadSigner(generateKeyPair().privateKey)
  assert.deepEqual(verifyOverviewRequest(token, expect({ keys: [{ kid: signer.kid, publicKey: other.publicKey }] })), { ok: false, reason: 'bad-signature' })
  assert.deepEqual(verifyOverviewRequest(token, expect({ now: NOW + 120 })), { ok: false, reason: 'expired' })

  const participant = issueParticipantAssertion(signer, { issuer: ISSUER, audience: TOOL, subject: 'paarweise-1', name: 'Anna', nonce: 'overview' }, { now: NOW })
  assert.deepEqual(verifyOverviewRequest(participant, expect()), { ok: false, reason: 'unsupported-header' })
  const login = issueLoginAssertion(signer, { issuer: ISSUER, audience: TOOL, subject: 'x', email: 'a@example.de', nonce: 'overview' }, { now: NOW })
  assert.deepEqual(verifyOverviewRequest(login, expect()), { ok: false, reason: 'unsupported-header' })
})

test('Antwort: nur Links auf das Tool, Felder gekürzt, höchstens MAX_OVERVIEW_ITEMS', () => {
  const items = parseOverviewResponse({
    version: 1,
    items: [
      { title: 'Silvester-Hütte', url: `${TOOL}/b/abc`, detail: 'du bekommst 23,40 €', badge: '+23,40 €', tone: 'positive' },
      { title: 'Fremd', url: 'https://boese.example/b/abc' },
      { title: 'Kein Link' },
      { title: '', url: `${TOOL}/b/leer` },
      { title: 'Zeilen\nund Ton', url: `${TOOL}/b/x`, tone: 'grell', detail: 'x'.repeat(500) },
      'kein Objekt'
    ]
  }, TOOL)
  assert.deepEqual(items, [
    { title: 'Silvester-Hütte', url: `${TOOL}/b/abc`, detail: 'du bekommst 23,40 €', badge: '+23,40 €', tone: 'positive' },
    { title: 'Zeilen und Ton', url: `${TOOL}/b/x`, detail: 'x'.repeat(200) }
  ])
  assert.equal(parseOverviewResponse({ version: 2, items: [] }, TOOL), null)
  assert.equal(parseOverviewResponse([], TOOL), null)
  const many = Array.from({ length: 50 }, (_, i) => ({ title: `Buch ${i}`, url: `${TOOL}/b/${i}` }))
  assert.equal(parseOverviewResponse({ version: 1, items: many }, TOOL)!.length, MAX_OVERVIEW_ITEMS)
})

test('buildOverviewResponse besteht parseOverviewResponse', () => {
  const built = buildOverviewResponse([{ title: 'T'.repeat(300), url: `${TOOL}/b/1`, badge: 'b'.repeat(80) }, { title: '  ', url: `${TOOL}/b/2` }])
  assert.equal(built.items.length, 1)
  assert.deepEqual(parseOverviewResponse(JSON.parse(JSON.stringify(built)), TOOL), built.items)
})

test('Zeitpunkt, „zu tun“ und weitere Links (v0.23.0): nur gültige Werte, Links nur ins Tool', () => {
  const parse = (entry: object) => parseOverviewResponse({ version: 1, items: [{ title: 'Grillabend', url: `${TOOL}/r/1`, ...entry }] }, TOOL)![0]
  assert.deepEqual(parse({ at: '2027-01-15T19:00:00+01:00', todo: true, links: [{ label: 'Zeitplan', url: `${TOOL}/go/zeitplan` }] }), {
    title: 'Grillabend', url: `${TOOL}/r/1`, at: '2027-01-15T18:00:00.000Z', todo: true, links: [{ label: 'Zeitplan', url: `${TOOL}/go/zeitplan` }]
  })
  // Ohne Zeitzone, kein Datum, falsche Typen: das Feld fehlt, der Eintrag bleibt.
  for (const at of ['2027-01-15T19:00:00', '2027-01-15', '2027-13-45T19:00:00Z', 'morgen', 1_800_000_000, null]) assert.equal('at' in parse({ at }), false)
  for (const todo of [false, 'true', 1]) assert.equal('todo' in parse({ todo }), false)
  const links = [
    { label: 'Fremd', url: 'https://boese.example/' }, { label: 'Skript', url: 'javascript:alert(1)' }, { label: ' ', url: `${TOOL}/leer` },
    { label: 'Ohne Adresse' }, 'kein Objekt', { label: 'Gut\nso', url: `${TOOL}/gut` }, { label: 'Zu viel', url: `${TOOL}/7` }
  ]
  assert.deepEqual(parse({ links }).links, [{ label: 'Gut so', url: `${TOOL}/gut` }])
  assert.equal('links' in parse({ links: 'x' }), false)
})

test('buildOverviewResponse mit allen Feldern besteht parseOverviewResponse', () => {
  const links = Array.from({ length: 9 }, (_, i) => ({ label: `Link ${i} ${'x'.repeat(80)}`, url: `${TOOL}/l/${i}` }))
  const built = buildOverviewResponse([{ title: 'Schicht', url: `${TOOL}/s/1`, at: '2027-01-15T18:00:00.000Z', todo: true, links }])
  assert.equal(built.items[0].links!.length, MAX_OVERVIEW_LINKS)
  assert.deepEqual(parseOverviewResponse(JSON.parse(JSON.stringify(built)), TOOL), built.items)
})

test('fetchOverview: 404 heißt „keine Übersicht“ (leer), jeder andere Fehler null (v0.24.1)', async t => {
  let status = 200
  const server = createServer((_request, response) => response.writeHead(status).end(JSON.stringify({ version: 1, items: [] })))
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve))
  t.after(() => server.close())
  const origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
  for (const [code, expected] of [[200, []], [404, []], [401, null], [500, null], [502, null]] as const) {
    status = code
    assert.deepEqual(await fetchOverview(origin, 'anfrage'), expected, String(code))
  }
})
