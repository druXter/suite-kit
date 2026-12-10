// ui/use-polled-view.ts
'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

export type PollConnection = {
  /** Letzte erfolgreiche Antwort (Uhr des Geräts) - für „Stand 18:42“. */
  lastOk: number
  /** Letzte Anfrage gescheitert: den letzten Stand mit Hinweis zeigen. */
  offline: boolean
  /** Nicht (mehr) lesbar (403/404) - z.B. zurück zum Entwurf, offline genommen oder neuer Schlüssel. */
  gone: boolean
}

export type PolledViewOptions<T> = {
  /** Abstand der Abfragen; dazu bis zu `jitterMs` zufällig, damit nicht alle Geräte im selben Moment fragen. */
  intervalMs: number
  /** Standard: 30 % von `intervalMs`. */
  jitterMs?: number
  /** Nach jeder neuen Antwort (200), z.B. um den Stand im Browser zu merken. */
  onData?: (data: T) => void
  /** Bei 403/404. */
  onGone?: () => void
}

/**
 * Hält eine Ansicht für Gäste, Tafel oder Einbettung aktuell (Polling mit ETag, Muster aus Zeitplan und Ticker): fragt
 * `url` mit dem letzten ETag ab (`304` = unverändert), nur solange der Tab sichtbar ist, und sofort beim Zurückkehren
 * in den Tab oder ins Netz. Der letzte Stand bleibt ohne Netz stehen (`connection.offline`).
 *
 * `reload(nextUrl)` fragt sofort und ohne ETag, z.B. „Ältere laden“ mit größerem `?n=`. Danach `url` auf denselben
 * Wert setzen, damit die folgenden Abfragen ihn nutzen.
 */
export function usePolledView<T>(url: string, initial: T, initialEtag: string, options: PolledViewOptions<T>) {
  const [data, setData] = useState(initial)
  const [connection, setConnection] = useState<PollConnection>(() => ({ lastOk: Date.now(), offline: false, gone: false }))
  const etag = useRef(initialEtag)
  const running = useRef(false)
  const callbacks = useRef({ onData: options.onData, onGone: options.onGone })
  useEffect(() => {
    callbacks.current = { onData: options.onData, onGone: options.onGone }
  })

  const poll = useCallback(async (target: string, fresh = false) => {
    if (running.current) return
    running.current = true
    try {
      const response = await fetch(target, { cache: 'no-store', headers: fresh ? {} : { 'If-None-Match': etag.current } })
      if (response.status === 200) {
        const next = (await response.json()) as T
        etag.current = response.headers.get('ETag') ?? ''
        setData(next)
        callbacks.current.onData?.(next)
        setConnection({ lastOk: Date.now(), offline: false, gone: false })
      } else if (response.status === 304) {
        setConnection({ lastOk: Date.now(), offline: false, gone: false })
      } else if (response.status === 403 || response.status === 404) {
        callbacks.current.onGone?.()
        setConnection(current => ({ ...current, offline: false, gone: true }))
      } else {
        setConnection(current => ({ ...current, offline: true }))
      }
    } catch {
      setConnection(current => ({ ...current, offline: true }))
    } finally {
      running.current = false
    }
  }, [])

  const { intervalMs } = options
  const jitterMs = options.jitterMs ?? intervalMs * 0.3
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined
    let stopped = false
    const schedule = () => {
      clearTimeout(timer)
      if (!stopped) timer = setTimeout(tick, intervalMs + Math.random() * jitterMs)
    }
    const tick = async () => {
      if (!document.hidden) await poll(url)
      schedule()
    }
    const wake = () => {
      if (document.hidden) return
      void poll(url)
      schedule()
    }
    schedule()
    document.addEventListener('visibilitychange', wake)
    window.addEventListener('online', wake)
    return () => {
      stopped = true
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', wake)
      window.removeEventListener('online', wake)
    }
  }, [url, intervalMs, jitterMs, poll])

  const reload = useCallback((nextUrl: string) => poll(nextUrl, true), [poll])
  return { data, connection, reload }
}
