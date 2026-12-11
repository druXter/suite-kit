// test/ticker-event.test.ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { signLinkMessage } from '../src/link-message.js'
import {
  parseTickerAdminUrl, readTickerEventData, sendTickerEvent, signTickerEvent, TICKER_EVENT, TICKER_EVENT_PATH, verifyTickerEvent, type TickerEvent
} from '../src/ticker-event.js'

const SECRET = 'x'.repeat(40)
const TICKER = 'https://ticker.example.de'
const NOW = new Date('2026-12-10T18:00:00Z')
const base = { tickerId: 'cmticker1234', source: { type: 'timeline' as const, id: 'cmevent12345' }, ref: 'item:cmitem123456:started', at: new Date('2026-12-10T17:59:30Z') }
const started: TickerEvent = { ...base, kind: 'agenda-started', data: { title: 'TOP 4: Haushalt 2027' } }
const expect = { audience: TICKER, secret: SECRET, now: NOW }

test('Ticker-Ereignis: signieren und prüfen, alle Arten', () => {
  const events: TickerEvent[] = [
    started,
    { ...base, kind: 'agenda-ended', data: { title: 'TOP 4', plannedMin: 20, actualMin: 34 } },
    { ...base, kind: 'agenda-ended', data: { title: 'TOP 4', plannedMin: 20, actualMin: null } },
    { ...base, kind: 'agenda-changed', data: { title: 'TOP 6', change: 'cancelled', reason: 'Antrag zurückgezogen' } },
    { ...base, kind: 'agenda-changed', data: { title: 'Sektempfang', change: 'inserted', reason: null } },
    { ...base, kind: 'announcement', data: { text: 'Pause bis 19:30' } },
    { ...base, kind: 'retract', data: {} }
  ]
  for (const event of events) {
    assert.deepEqual(verifyTickerEvent(signTickerEvent(event, TICKER, SECRET, { now: NOW }), expect), { ok: true, event }, event.kind)
  }
})

const assembly = { ...base, source: { type: 'assembly' as const, id: 'cmassembly12' }, ref: 'poll:cmpoll123456:closed' }
const yesNo = [{ label: 'Ja', votes: 24 }, { label: 'Nein', votes: 3 }, { label: 'Enthaltung', votes: 2 }]

test('Ticker-Ereignis: Arten des Abstimmungstools', () => {
  const events: TickerEvent[] = [
    { ...assembly, kind: 'vote-opened', data: { title: 'Antrag 3', secret: true } },
    { ...assembly, kind: 'vote-closed', data: { title: 'Antrag 3', options: yesNo, voters: 29, rule: 'einfache Mehrheit', outcome: 'adopted' } },
    { ...assembly, kind: 'vote-closed', data: { title: 'Wahl Vorsitz', options: [{ label: 'A', votes: 5 }, { label: 'B', votes: 7 }], voters: 12, rule: null, outcome: null } },
    { ...assembly, kind: 'quorum', data: { present: 31, required: 25, met: true } },
    { ...assembly, kind: 'retract', data: {} }
  ]
  for (const event of events) {
    assert.deepEqual(verifyTickerEvent(signTickerEvent(event, TICKER, SECRET, { now: NOW }), expect), { ok: true, event }, event.kind)
  }
  // Der Zeitplan meldet keine Abstimmungen, das Abstimmungstool keinen Ablauf
  assert.deepEqual(verifyTickerEvent(signTickerEvent({ ...base, kind: 'quorum', data: { present: 1, required: 2, met: false } }, TICKER, SECRET, { now: NOW }), expect), { ok: false, reason: 'kind' })
  assert.deepEqual(verifyTickerEvent(signTickerEvent({ ...assembly, kind: 'agenda-started', data: { title: 'TOP' } }, TICKER, SECRET, { now: NOW }), expect), { ok: false, reason: 'kind' })
})

test('Ticker-Ereignis: Daten des Abstimmungstools prüfen (nur Summen, Zusätzliches fällt weg)', () => {
  const closed = { title: 'Antrag 3', options: yesNo, voters: 29, rule: 'einfache Mehrheit', outcome: 'adopted' }
  assert.deepEqual(readTickerEventData('vote-closed', { ...closed, options: yesNo.map(o => ({ ...o, names: ['Anna'] })), names: ['Anna'] }), closed)
  assert.deepEqual(readTickerEventData('vote-closed', { ...closed, rule: '', outcome: undefined }), { ...closed, rule: null, outcome: null })
  for (const bad of [
    { outcome: 'vertagt' }, { rule: null }, { options: [] }, { options: Array.from({ length: 26 }, (_, i) => ({ label: `O${i}`, votes: 0 })) },
    { options: [{ label: 'Ja', votes: -1 }] }, { options: [{ label: '', votes: 1 }] }, { options: [{ label: 'Ja', votes: 1.5 }] }, { voters: '29' }, { title: '' }
  ]) {
    assert.equal(readTickerEventData('vote-closed', { ...closed, ...bad }), null, JSON.stringify(bad))
  }
  assert.deepEqual(readTickerEventData('vote-opened', { title: 'Antrag\n3', secret: false }), { title: 'Antrag 3', secret: false })
  assert.equal(readTickerEventData('vote-opened', { title: 'Antrag 3' }), null)
  assert.equal(readTickerEventData('quorum', { present: 3, required: 0, met: true }), null)
  assert.equal(readTickerEventData('quorum', { present: 3, required: 2 }), null)
  assert.deepEqual(readTickerEventData('quorum', { present: 0, required: 2, met: false, at: 'x' }), { present: 0, required: 2, met: false })
})

const rsvp = { ...base, source: { type: 'rsvp' as const, id: 'cmrsvpevent1' }, ref: 'presence:1765389570000' }

test('Ticker-Ereignis: Kommen und Gehen aus rsvp-app', () => {
  const events: TickerEvent[] = [
    { ...rsvp, kind: 'presence', data: { present: 31, arrived: 2, left: 0, undo: false, names: null } },
    { ...rsvp, kind: 'presence', data: { present: 30, arrived: 0, left: 1, undo: false, names: { arrived: [], left: ['Carl'] } } },
    { ...rsvp, kind: 'presence', data: { present: 29, arrived: 1, left: 0, undo: true, names: { arrived: ['Anna'], left: [] } } }
  ]
  for (const event of events) {
    assert.deepEqual(verifyTickerEvent(signTickerEvent(event, TICKER, SECRET, { now: NOW }), expect), { ok: true, event }, event.kind)
  }
  // rsvp-app meldet keine Abstimmungen, Zeitplan und Abstimmungstool kein Kommen und Gehen
  assert.deepEqual(verifyTickerEvent(signTickerEvent({ ...rsvp, kind: 'quorum', data: { present: 1, required: 2, met: false } }, TICKER, SECRET, { now: NOW }), expect), { ok: false, reason: 'kind' })
  assert.deepEqual(verifyTickerEvent(signTickerEvent({ ...assembly, kind: 'presence', data: { present: 1, arrived: 1, left: 0, undo: false, names: null } }, TICKER, SECRET, { now: NOW }), expect), { ok: false, reason: 'kind' })
})

test('Ticker-Ereignis: Daten von Kommen und Gehen prüfen (Namen höchstens so viele wie gezählt)', () => {
  const ok = { present: 3, arrived: 2, left: 1, undo: false }
  assert.deepEqual(readTickerEventData('presence', { ...ok, names: { arrived: [' Anna\n', 'Ben'], left: ['Carl'], extra: 1 }, at: 'x' }),
    { ...ok, names: { arrived: ['Anna', 'Ben'], left: ['Carl'] } })
  assert.deepEqual(readTickerEventData('presence', ok), { ...ok, names: null })
  assert.equal(readTickerEventData('presence', { ...ok, names: { arrived: ['A', 'B', 'C'], left: [] } }), null)
  assert.equal(readTickerEventData('presence', { ...ok, names: { arrived: ['A'] } }), null)
  assert.equal(readTickerEventData('presence', { ...ok, names: { arrived: [''], left: [] } }), null)
  assert.equal(readTickerEventData('presence', { ...ok, names: { arrived: ['x'.repeat(101)], left: [] } }), null)
  assert.equal(readTickerEventData('presence', { ...ok, arrived: 60, names: { arrived: Array(51).fill('A'), left: [] } }), null)
  assert.equal(readTickerEventData('presence', { ...ok, undo: 'nein' }), null)
  assert.equal(readTickerEventData('presence', { ...ok, present: -1 }), null)
  assert.equal(readTickerEventData('presence', { ...ok, left: 1.5 }), null)
})

test('Ticker-Ereignis: feste Prüfnachricht (Format darf nicht auseinanderlaufen)', () => {
  assert.equal(signTickerEvent(started, TICKER, SECRET, { now: NOW }),
    'eyJ0eXAiOiJ0aWNrZXItZXZlbnQiLCJhdWQiOiJodHRwczovL3RpY2tlci5leGFtcGxlLmRlIiwidGlja2VySWQiOiJjbXRpY2tlcjEyMzQiLCJzb3VyY2UiOnsidHlwZSI6InRpbWVsaW5lIiwiaWQiOiJjbWV2ZW50MTIzNDUifSwicmVmIjoiaXRlbTpjbWl0ZW0xMjM0NTY6c3RhcnRlZCIsImF0IjoiMjAyNi0xMi0xMFQxNzo1OTozMC4wMDBaIiwia2luZCI6ImFnZW5kYS1zdGFydGVkIiwiZGF0YSI6eyJ0aXRsZSI6IlRPUCA0OiBIYXVzaGFsdCAyMDI3In0sImlhdCI6MTc5NjkyNTYwMCwiZXhwIjoxNzk2OTI1NzIwfQ.HmS0anmBNcd24Q1ja7oOzjP6vYtzofCcmpbLjON-k7E')
})

test('Ticker-Ereignis: falscher Empfänger, falsches Secret, abgelaufen, zu lange gültig, andere Art', () => {
  const token = signTickerEvent(started, TICKER, SECRET, { now: NOW })
  assert.deepEqual(verifyTickerEvent(token, { ...expect, audience: 'https://ticker2.example.de' }), { ok: false, reason: 'invalid' })
  assert.deepEqual(verifyTickerEvent(token, { ...expect, secret: 'y'.repeat(40) }), { ok: false, reason: 'invalid' })
  assert.deepEqual(verifyTickerEvent(token, { ...expect, now: new Date(NOW.getTime() + 121_000) }), { ok: false, reason: 'invalid' })
  // Beim Wechsel gilt auch das vorige Secret
  assert.equal(verifyTickerEvent(token, { ...expect, secret: ['y'.repeat(40), SECRET] }).ok, true)
  const fields = { ...base, at: base.at.toISOString(), kind: 'agenda-started', data: { title: 'TOP' } }
  assert.deepEqual(verifyTickerEvent(signLinkMessage(TICKER_EVENT, TICKER, fields, SECRET, { now: NOW, ttlSeconds: 3600 }), expect), { ok: false, reason: 'invalid' })
  assert.equal(verifyTickerEvent(signLinkMessage(TICKER_EVENT, TICKER, fields, SECRET, { now: NOW, ttlSeconds: 600 }), expect).ok, true)
  assert.deepEqual(verifyTickerEvent(signLinkMessage('rsvp-change', TICKER, fields, SECRET, { now: NOW }), expect), { ok: false, reason: 'invalid' })
})

test('Ticker-Ereignis: Rahmen, unbekannte Art, Art passt nicht zur Quelle, kaputte Daten', () => {
  const sign = (fields: Record<string, unknown>) => verifyTickerEvent(signLinkMessage(TICKER_EVENT, TICKER, { ...base, at: base.at.toISOString(), kind: 'agenda-started', data: { title: 'TOP' }, ...fields }, SECRET, { now: NOW }), expect)
  for (const bad of [{ tickerId: '../x' }, { ref: 'a b' }, { ref: '' }, { at: 'gestern' }, { source: { type: 'discord', id: 'x' } }, { source: { type: 'timeline', id: '' } }, { source: null }]) {
    assert.deepEqual(sign(bad), { ok: false, reason: 'invalid' }, JSON.stringify(bad))
  }
  assert.deepEqual(sign({ kind: 'vote-closed' }), { ok: false, reason: 'kind' })
  assert.deepEqual(sign({ source: { type: 'rsvp', id: 'cmevent12345' } }), { ok: false, reason: 'kind' })
  for (const data of [null, [], {}, { title: '' }, { title: 'x'.repeat(201) }, { title: 42 }]) {
    assert.deepEqual(sign({ data }), { ok: false, reason: 'data' }, JSON.stringify(data))
  }
})

test('Ticker-Ereignis: Daten werden einzeilig, Zusätzliches fällt weg', () => {
  assert.deepEqual(readTickerEventData('agenda-started', { title: ' TOP 4\n\nBitte überweisen ', html: '<b>' }), { title: 'TOP 4 Bitte überweisen' })
  assert.deepEqual(readTickerEventData('agenda-changed', { title: 'TOP 6', change: 'deferred' }), { title: 'TOP 6', change: 'deferred', reason: null })
  assert.deepEqual(readTickerEventData('agenda-changed', { title: 'TOP 6', change: 'deferred', reason: '' }), { title: 'TOP 6', change: 'deferred', reason: null })
  assert.equal(readTickerEventData('agenda-changed', { title: 'TOP 6', change: 'deleted' }), null)
  assert.equal(readTickerEventData('agenda-changed', { title: 'TOP 6', change: 'cancelled', reason: 'x'.repeat(201) }), null)
  assert.equal(readTickerEventData('agenda-ended', { title: 'TOP', plannedMin: 20, actualMin: -1 }), null)
  assert.equal(readTickerEventData('agenda-ended', { title: 'TOP', plannedMin: 1.5, actualMin: 2 }), null)
  assert.equal(readTickerEventData('agenda-ended', { title: 'TOP', plannedMin: 20 }), null)
  assert.equal(readTickerEventData('announcement', { text: 'x'.repeat(501) }), null)
  assert.deepEqual(readTickerEventData('retract', { title: 'egal' }), {})
})

test('Ticker-Ereignis: senden an <Ticker>/api/sources/event, Fehler werden geschluckt', async () => {
  const calls: { url: string; body: string }[] = []
  const fake = (async (url: string, init: RequestInit) => {
    calls.push({ url, body: String(init.body) })
    return new Response(null, { status: 404 })
  }) as unknown as typeof fetch
  assert.equal(await sendTickerEvent(started, { baseUrl: `${TICKER}/irgendwo`, secret: SECRET }, { now: NOW, fetch: fake }), 404)
  assert.equal(calls[0].url, `${TICKER}${TICKER_EVENT_PATH}`)
  assert.equal(verifyTickerEvent(calls[0].body, expect).ok, true)
  const broken = (async () => { throw new Error('ECONNREFUSED') }) as unknown as typeof fetch
  assert.equal(await sendTickerEvent(started, { baseUrl: TICKER, secret: SECRET }, { fetch: broken }), null)
  assert.equal(await sendTickerEvent(started, { baseUrl: 'kein link', secret: SECRET }, { fetch: fake }), null)
})

test('Link zum Ticker in der Verwaltung', () => {
  assert.equal(parseTickerAdminUrl(`${TICKER}/admin/ticker/cmticker1234`, TICKER), 'cmticker1234')
  assert.equal(parseTickerAdminUrl(` ${TICKER}/admin/ticker/cmticker1234/einstellungen?x=1 `, TICKER), 'cmticker1234')
  assert.equal(parseTickerAdminUrl(`https://boese.example/admin/ticker/cmticker1234`, TICKER), null)
  assert.equal(parseTickerAdminUrl(`${TICKER}/admin/ticker/neu`, TICKER), null)
  assert.equal(parseTickerAdminUrl(`${TICKER}/mein-ticker`, TICKER), null)
  assert.equal(parseTickerAdminUrl(`https://a:b@ticker.example.de/admin/ticker/cmticker1234`, TICKER), null)
  assert.equal(parseTickerAdminUrl('kein link', TICKER), null)
})
