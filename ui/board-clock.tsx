// ui/board-clock.tsx
'use client'

import { useNow } from './use-now.js'

/**
 * Uhr einer Tafel (Zeitplan, Sitzungs-Tafel, Ticker): Stunden und Minuten in der Zeitzone des Anlasses, erst im Browser
 * (beim ersten Rendern leer, siehe useNow). Größe und Farbe bestimmt das Tool über `className`.
 */
export default function BoardClock({ timezone = 'Europe/Berlin', className = '' }: { timezone?: string; className?: string }) {
  const minute = useNow(60_000)
  return (
    <p aria-label="Uhrzeit" className={className}>
      {minute === null ? '' : new Date(minute).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit', timeZone: timezone })}
    </p>
  )
}
