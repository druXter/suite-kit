// test/guests.test.ts
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { test } from 'node:test'
import { issueAnswerRequest, verifyAnswerRequest } from '../src/answer.js'
import { buildGuestList, fetchGuestList, issueGuestsRequest, MAX_GUESTS, parseGuestList, verifyGuestsRequest, type Guest } from '../src/guests.js'
import { generateKeyPair, loadSigner } from '../src/keys.js'
import { buildOverviewResponse, issueOverviewRequest, parseOverviewResponse, verifyOverviewRequest } from '../src/overview.js'

const ISSUER = 'https://konto.example.de'
const TOOL = 'https://rsvp.example.de'
const NOW = 1_800_000_000
const signer = loadSigner(generateKeyPair().privateKey)
const expect = { issuer: ISSUER, audience: TOOL, keys: [{ kid: signer.kid, publicKey: signer.publicKey }], now: NOW }
const who = { issuer: ISSUER, audience: TOOL, subject: 'paarweise-1' }

test('Anfrage: Hin- und Rückweg, höchstens 60 Sekunden, mit keiner anderen Art verwechselbar', () => {
  const request = issueGuestsRequest(signer, { ...who, item: 'evt1' }, { now: NOW, ttlSeconds: 600 })
  assert.deepEqual(verifyGuestsRequest(request, expect), { ok: true, claims: { iss: ISSUER, aud: TOOL, sub: 'paarweise-1', item: 'evt1', iat: NOW, exp: NOW + 60 } })
  assert.deepEqual(verifyGuestsRequest(request, { ...expect, now: NOW + 120 }), { ok: false, reason: 'expired' })
  assert.deepEqual(verifyGuestsRequest(request, { ...expect, audience: 'https://x.example' }), { ok: false, reason: 'wrong-audience' })
  const other = { ok: false, reason: 'unsupported-header' }
  assert.deepEqual(verifyAnswerRequest(request, expect), other)
  assert.deepEqual(verifyOverviewRequest(request, expect), other)
  assert.deepEqual(verifyGuestsRequest(issueOverviewRequest(signer, who, { now: NOW }), expect), other)
  assert.deepEqual(verifyGuestsRequest(issueAnswerRequest(signer, { ...who, action: 'form', item: 'evt1' }, { now: NOW }), expect), other)
  assert.throws(() => issueGuestsRequest(signer, { ...who, item: '../x' }))
})

test('Liste: nur bekannte Felder, gekürzt, Unbrauchbares fällt weg', () => {
  const guests: Guest[] = [{ name: 'Ada', state: 'yes', count: 3, with: '+ Eva, Leo', brings: 'Salat' }, { name: 'Ben', state: 'no', note: 'Bin im\nUrlaub' }]
  const list = buildGuestList(guests)
  assert.deepEqual(list.guests[1], { name: 'Ben', state: 'no', note: 'Bin im Urlaub' })
  assert.deepEqual(parseGuestList(JSON.parse(JSON.stringify(list))), list)
  // Was ein Tool nie schicken sollte, kommt auch beim Anbieter nicht an
  assert.deepEqual(parseGuestList({ version: 1, guests: [{ name: 'Ada', state: 'yes', email: 'ada@example.de', count: 1 }, { name: ' ', state: 'yes' }, { name: 'X', state: 'neu' }, null, 'x'] }), { version: 1, guests: [{ name: 'Ada', state: 'yes' }] })
  assert.equal(buildGuestList(Array.from({ length: MAX_GUESTS + 5 }, () => ({ name: 'A'.repeat(500), state: 'yes' as const, count: 9999 }))).guests.length, MAX_GUESTS)
  for (const bad of [null, [], 'x', { version: 2, guests: [] }, { version: 1 }]) assert.equal(parseGuestList(bad), null)
})

test('Übersicht nennt die Kennung, ungültige fallen weg', () => {
  const items = [{ title: 'Fest', url: `${TOOL}/fest`, guests: 'evt1' }, { title: 'Grillen', url: `${TOOL}/g`, guests: '../x' }]
  assert.deepEqual(parseOverviewResponse(buildOverviewResponse(items), TOOL)!.map(item => item.guests), ['evt1', undefined])
  assert.deepEqual(parseOverviewResponse({ version: 1, items }, TOOL)!.map(item => item.guests), ['evt1', undefined])
})

test('Abruf: 404 heißt weg, alles andere Unbrauchbare fehlgeschlagen', async () => {
  let reply: [number, string] = [200, '']
  const seen: string[] = []
  const server = createServer((request, response) => {
    seen.push(`${request.method} ${request.url}`)
    response.writeHead(reply[0], reply[0] === 302 ? { Location: '/woanders' } : {}).end(reply[1])
  })
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve))
  const origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
  try {
    reply = [200, '{"version":1,"guests":[{"name":"Ada","state":"maybe"}]}']
    assert.deepEqual(await fetchGuestList(origin, 'x'), { version: 1, guests: [{ name: 'Ada', state: 'maybe' }] })
    reply = [404, '']
    assert.equal(await fetchGuestList(origin, 'x'), 'gone')
    for (const bad of [[500, ''], [200, '<html>'], [200, '{}'], [302, '']] as [number, string][]) {
      reply = bad
      assert.equal(await fetchGuestList(origin, 'x'), 'failed')
    }
    assert.ok(seen.every(line => line === 'POST /api/suite/guests'))
  } finally {
    server.close()
  }
})
