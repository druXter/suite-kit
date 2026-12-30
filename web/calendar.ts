// web/calendar.ts - Kalender zum Abonnieren oder Herunterladen (iCalendar, RFC 5545).

export const CALENDAR_CONTENT_TYPE = 'text/calendar; charset=utf-8'

export type CalendarEntry = {
  /** Bleibt gleich, solange es derselbe Termin ist: Daran erkennt der Kalender ihn bei Änderungen wieder. */
  uid: string
  start: Date
  end: Date
  title: string
  place?: string | null
  /** Beschreibung, Zeilenumbrüche bleiben */
  text?: string | null
  url?: string | null
  /** Noch nicht fest, etwa eine offene Einladung */
  tentative?: boolean
}

/** Text maskieren (RFC 5545 Abschnitt 3.3.11). Steuerzeichen fallen weg, sonst ließen sich Zeilen einschleusen. */
function escapeText(value: string): string {
  return value
    .replace(/\r\n?|[\u0085\u2028\u2029]/g, '\n')
    .replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ')
    .replace(/[\\;,]/g, '\\$&')
    .replace(/\n/g, '\\n')
}

function utc(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
}

const encoder = new TextEncoder()

/** Höchstens 75 Bytes je Zeile, Fortsetzungen beginnen mit einem Leerzeichen, nie mitten in einem Zeichen (Abschnitt 3.1). */
function fold(line: string): string {
  let folded = ''
  let bytes = 0
  for (const char of line) {
    const size = encoder.encode(char).length
    if (bytes + size > 75) {
      folded += '\r\n '
      bytes = 1
    }
    folded += char
    bytes += size
  }
  return folded
}

/**
 * Baut den Kalender. Zeiten stehen in UTC, jeder Kalender rechnet sie in die eigene Zeitzone um. `refreshMinutes` ist nur eine
 * Bitte an abonnierende Kalender, viele fragen seltener.
 */
export function buildCalendar(
  entries: CalendarEntry[],
  { name, tool, refreshMinutes, now = new Date() }: { name: string; tool: string; refreshMinutes?: number; now?: Date }
): string {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    `PRODID:-//${escapeText(tool)}//DE`,
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `NAME:${escapeText(name)}`,
    `X-WR-CALNAME:${escapeText(name)}`,
    ...(refreshMinutes ? [`REFRESH-INTERVAL;VALUE=DURATION:PT${refreshMinutes}M`, `X-PUBLISHED-TTL:PT${refreshMinutes}M`] : []),
    ...entries.flatMap(entry => [
      'BEGIN:VEVENT',
      `UID:${escapeText(entry.uid)}`,
      `DTSTAMP:${utc(now)}`,
      `DTSTART:${utc(entry.start)}`,
      `DTEND:${utc(entry.end)}`,
      `SUMMARY:${escapeText(entry.title)}`,
      ...(entry.place ? [`LOCATION:${escapeText(entry.place)}`] : []),
      ...(entry.text ? [`DESCRIPTION:${escapeText(entry.text)}`] : []),
      // URL ist kein Text und wird nicht maskiert. new URL() kodiert Umbrüche und Leerzeichen.
      ...(entry.url && URL.canParse(entry.url) ? [`URL:${new URL(entry.url).href}`] : []),
      `STATUS:${entry.tentative ? 'TENTATIVE' : 'CONFIRMED'}`,
      'END:VEVENT'
    ]),
    'END:VCALENDAR'
  ]
  return lines.map(line => `${fold(line)}\r\n`).join('')
}
