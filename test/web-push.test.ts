// test/web-push.test.ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createDecipheriv, createECDH, createPublicKey, hkdfSync, randomBytes, verify } from 'node:crypto'
import { encryptPushPayload, sendPush, vapidAuthorization, vapidKeys, type VapidKeys } from '../src/web-push.js'

function browser() {
  const ecdh = createECDH('prime256v1')
  const p256dh = ecdh.generateKeys()
  const auth = randomBytes(16)
  return { ecdh, subscription: { p256dh: p256dh.toString('base64url'), auth: auth.toString('base64url') } }
}

/** Entschlüsseln wie ein Browser (RFC 8291) - die Gegenprobe zu encryptPushPayload. */
function decrypt(payload: Buffer, ua: ReturnType<typeof browser>): string {
  const salt = payload.subarray(0, 16)
  const idlen = payload[20]
  const asPublic = payload.subarray(21, 21 + idlen)
  const ciphertext = payload.subarray(21 + idlen)
  const uaPublic = Buffer.from(ua.subscription.p256dh, 'base64url')
  const shared = ua.ecdh.computeSecret(asPublic)
  const info = Buffer.concat([Buffer.from('WebPush: info\0'), uaPublic, asPublic])
  const ikm = Buffer.from(hkdfSync('sha256', shared, Buffer.from(ua.subscription.auth, 'base64url'), info, 32))
  const cek = Buffer.from(hkdfSync('sha256', ikm, salt, Buffer.from('Content-Encoding: aes128gcm\0'), 16))
  const nonce = Buffer.from(hkdfSync('sha256', ikm, salt, Buffer.from('Content-Encoding: nonce\0'), 12))
  const decipher = createDecipheriv('aes-128-gcm', cek, nonce)
  decipher.setAuthTag(ciphertext.subarray(ciphertext.length - 16))
  const plain = Buffer.concat([decipher.update(ciphertext.subarray(0, ciphertext.length - 16)), decipher.final()])
  assert.equal(plain[plain.length - 1], 2)
  return plain.subarray(0, plain.length - 1).toString('utf8')
}

function vapid(): VapidKeys {
  const ecdh = createECDH('prime256v1')
  ecdh.generateKeys()
  return { publicKey: ecdh.getPublicKey().toString('base64url'), privateKey: ecdh.getPrivateKey().toString('base64url'), subject: 'mailto:test@example.de' }
}

test('Web Push: nur der Browser mit dem Abo kann den Inhalt lesen (RFC 8291)', () => {
  const ua = browser()
  const message = JSON.stringify({ title: 'Ticker', body: 'Wichtig: Pause bis 19:30 ⏸', url: '/sitzung' })
  const payload = encryptPushPayload(Buffer.from(message), ua.subscription)
  assert.equal(payload.readUInt32BE(16), 4096)
  assert.equal(decrypt(payload, ua), message)
  // Jede Nachricht mit frischem Schlüssel und Salz
  assert.notDeepEqual(encryptPushPayload(Buffer.from(message), ua.subscription), payload)
  assert.throws(() => decrypt(payload, browser()))
})

test('Web Push: VAPID-JWT für den Origin des Push-Dienstes, signiert mit unserem Schlüssel', () => {
  const keys = vapid()
  const now = new Date('2026-12-11T18:00:00Z')
  const header = vapidAuthorization('https://fcm.googleapis.com/fcm/send/abc', keys, now)
  const match = /^vapid t=([^.]+)\.([^.]+)\.([^,]+), k=(.+)$/.exec(header)!
  assert.equal(match[4], keys.publicKey)
  assert.deepEqual(JSON.parse(Buffer.from(match[2], 'base64url').toString()), { aud: 'https://fcm.googleapis.com', exp: now.getTime() / 1000 + 12 * 3600, sub: keys.subject })
  const raw = Buffer.from(keys.publicKey, 'base64url')
  const publicKey = createPublicKey({ format: 'jwk', key: { kty: 'EC', crv: 'P-256', x: raw.subarray(1, 33).toString('base64url'), y: raw.subarray(33, 65).toString('base64url') } })
  assert.ok(verify('sha256', Buffer.from(`${match[1]}.${match[2]}`), { key: publicKey, dsaEncoding: 'ieee-p1363' }, Buffer.from(match[3], 'base64url')))
  assert.equal(vapidKeys({ VAPID_PUBLIC_KEY: 'a', VAPID_PRIVATE_KEY: 'b' }), null)
  assert.deepEqual(vapidKeys({ VAPID_PUBLIC_KEY: 'a', VAPID_PRIVATE_KEY: 'b', VAPID_SUBJECT: 'c' }), { publicKey: 'a', privateKey: 'b', subject: 'c' })
})

test('Web Push: senden, erloschene Abos melden, Fehler schlucken, ohne Schlüssel nichts', async () => {
  const keys = vapid()
  const targets = ['ok', 'weg', 'kaputt', 'ok2'].map(id => ({ id, endpoint: `https://fcm.googleapis.com/fcm/send/${id}`, ...browser().subscription }))
  const seen: { url: string; headers: Record<string, string> }[] = []
  const fake = (async (url: string, init: RequestInit) => {
    seen.push({ url, headers: init.headers as Record<string, string> })
    if (url.endsWith('/weg')) return new Response(null, { status: 410 })
    if (url.endsWith('/kaputt')) throw new Error('offline')
    return new Response(null, { status: 201 })
  }) as typeof fetch
  let gone: string[] = []
  const delivered = await sendPush(targets, { title: 'T', body: 'B', url: '/' }, { ttlSeconds: 600, urgency: 'high' }, async ids => { gone = ids }, { keys, fetch: fake })
  assert.equal(delivered, 2)
  assert.deepEqual(gone, ['weg'])
  assert.equal(seen.length, 4)
  assert.equal(seen[0].headers.TTL, '600')
  assert.equal(seen[0].headers.Urgency, 'high')
  assert.equal(seen[0].headers['Content-Encoding'], 'aes128gcm')
  assert.equal(await sendPush(targets, { title: 'T', body: 'B', url: '/' }, {}, async () => {}, { keys: null, fetch: fake }), 0)
})
