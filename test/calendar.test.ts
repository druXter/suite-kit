// test/calendar.test.ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buildCalendar, type CalendarEntry } from '../web/calendar.js'

const NOW = new Date('2026-12-30T10:00:00.123Z')
const entry = (extra: Partial<CalendarEntry> = {}): CalendarEntry => ({
  uid: 'a@tool.example', title: 'Sommerfest', start: new Date('2027-07-01T16:00:00Z'), end: new Date('2027-07-01T20:30:00Z'), ...extra
})
const build = (entries: CalendarEntry[]) => buildCalendar(entries, { name: 'Mein Kalender', tool: 'Test', now: NOW })
/** Wie ein Kalender liest: erst Umbrüche aufheben, dann Zeilen trennen. */
const read = (ics: string) => ics.replace(/\r\n /g, '').split('\r\n')

test('Kalender mit einem Termin: Zeiten in UTC, CRLF, Name und Bitte um Abruf', () => {
  const ics = buildCalendar([entry({ place: 'Foyer', url: 'https://tool.example/a?b=1,2;3', tentative: true })], { name: 'Mein Kalender', tool: 'Test', refreshMinutes: 60, now: NOW })
  assert.equal(ics, [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Test//DE', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'NAME:Mein Kalender', 'X-WR-CALNAME:Mein Kalender',
    'REFRESH-INTERVAL;VALUE=DURATION:PT60M', 'X-PUBLISHED-TTL:PT60M',
    'BEGIN:VEVENT', 'UID:a@tool.example', 'DTSTAMP:20261230T100000Z', 'DTSTART:20270701T160000Z', 'DTEND:20270701T203000Z', 'SUMMARY:Sommerfest',
    'LOCATION:Foyer', 'URL:https://tool.example/a?b=1,2;3', 'STATUS:TENTATIVE', 'END:VEVENT', 'END:VCALENDAR', ''
  ].join('\r\n'))
})

test('Text maskiert: Komma, Semikolon, Backslash und Umbrüche', () => {
  const lines = read(build([entry({ title: 'Kaffee, Kuchen; Tee \\ Saft', text: 'eins\r\nzwei\u2028drei' })]))
  assert.ok(lines.includes('SUMMARY:Kaffee\\, Kuchen\\; Tee \\\\ Saft'))
  assert.ok(lines.includes('DESCRIPTION:eins\\nzwei\\ndrei'))
})

test('niemand schleust über Texte oder Links Zeilen ein', () => {
  const evil = 'x\r\nEND:VEVENT\rBEGIN:VEVENT\nSUMMARY:falsch\u0085ATTACH:y'
  const lines = read(build([entry({ uid: evil, title: evil, place: evil, text: evil, url: `https://tool.example/${evil}` })]))
  assert.equal(lines.filter(line => line === 'BEGIN:VEVENT').length, 1)
  assert.equal(lines.filter(line => line === 'END:VEVENT').length, 1)
  assert.equal(lines.filter(line => line.startsWith('SUMMARY:')).length, 1)
  assert.ok(!lines.some(line => line.startsWith('ATTACH')))
  assert.ok(!read(build([entry({ url: 'kein Link' })])).some(line => line.startsWith('URL')))
})

test('Zeilen höchstens 75 Bytes, kein Zeichen zerteilt', () => {
  const text = 'Übergrößenträger 🎉 '.repeat(20).trim()
  const ics = build([entry({ text })])
  for (const line of ics.split('\r\n')) assert.ok(Buffer.byteLength(line) <= 75, line)
  assert.ok(!ics.includes('\ufffd'))
  assert.ok(read(ics).includes(`DESCRIPTION:${text}`))
})
