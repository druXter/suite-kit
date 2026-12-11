// ui/push-client.ts - Browser-Helfer für Push-Mitteilungen (seit v0.21.0, Gegenstück zu `sendPush` in suite-kit).

/** Kann dieser Browser Push? Auf iPhone/iPad nur als installierte App (iOS 16.4+). */
export function pushSupported(): boolean {
  return typeof navigator !== 'undefined' && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window
}

/** VAPID-Schlüssel (base64url) für `pushManager.subscribe({ applicationServerKey })`. */
export function keyToBytes(base64url: string): Uint8Array<ArrayBuffer> {
  const base64 = base64url.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (base64url.length % 4)) % 4)
  return Uint8Array.from(atob(base64), c => c.charCodeAt(0))
}

/** Der Service Worker des Tools (`/sw.js`, derselbe wie für die Installierbarkeit) - register ist idempotent. */
export async function pushRegistration(): Promise<ServiceWorkerRegistration> {
  return navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' })
}
