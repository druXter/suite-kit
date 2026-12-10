// ui/use-now.ts
'use client'

import { useCallback, useEffect, useSyncExternalStore } from 'react'

/**
 * Aktuelle Zeit des Geräts in Schritten von `stepMs` (60 000 = Uhr einer Tafel, 5 000 = Spielminuten) - erst im
 * Browser: Der Server kennt die Uhrzeit beim Anzeigen nicht, darum null beim ersten Rendern (so stimmen Server-HTML und
 * Browser überein). Gerundet, damit die Komponente nur bei einem neuen Schritt neu rendert. Geprüft wird höchstens alle
 * fünf Sekunden.
 */
export function useNow(stepMs: number): number | null {
  const subscribe = useCallback((onChange: () => void) => {
    const timer = setInterval(onChange, Math.min(stepMs, 5_000))
    return () => clearInterval(timer)
  }, [stepMs])
  return useSyncExternalStore(subscribe, () => Math.floor(Date.now() / stepMs) * stepMs, () => null)
}

type WakeLockSentinel = { release: () => Promise<void> }
type WakeLockApi = { request: (type: 'screen') => Promise<WakeLockSentinel> }

/**
 * Bildschirm an lassen (Screen Wake Lock), wo der Browser es kann - für Tafeln auf Beamer und Saal-Bildschirm, die
 * sonst nach ein paar Minuten schwarz werden. Nach dem Zurückkehren in den Tab neu anfordern (der Browser gibt die
 * Sperre beim Verlassen frei). Ohne Unterstützung oder bei Ablehnung passiert nichts.
 */
export function useWakeLock(enabled = true): void {
  useEffect(() => {
    if (!enabled) return
    let lock: WakeLockSentinel | null = null
    let stopped = false
    const request = async () => {
      try {
        const wakeLock = (navigator as Navigator & { wakeLock?: WakeLockApi }).wakeLock
        if (!wakeLock || document.hidden || stopped) return
        lock = await wakeLock.request('screen')
      } catch {
        // Abgelehnt (Energiesparmodus, keine Berechtigung): ohne Sperre weiter.
      }
    }
    const onVisible = () => {
      if (!document.hidden) void request()
    }
    void request()
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      stopped = true
      document.removeEventListener('visibilitychange', onVisible)
      void lock?.release().catch(() => {})
    }
  }, [enabled])
}
