// test/overview.test.ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { b64uDecode } from '../src/base64url.js'
import { issueLoginAssertion } from '../src/assertion.js'
import { issueParticipantAssertion } from '../src/participant.js'
import {
  buildOverviewResponse, issueOverviewRequest, MAX_OVERVIEW_ITEMS, OVERVIEW_REQUEST_TYP, parseOverviewResponse, verifyOverviewRequest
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
