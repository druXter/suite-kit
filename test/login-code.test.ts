// test/login-code.test.ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  createLoginCode, formatLoginCode, LOGIN_CODE_MAX_ATTEMPTS, LOGIN_CODE_TTL_MS, normalizeLoginCode, redeemLoginCode,
  type LoginCodeRecord, type LoginCodeStore
} from '../src/login-code.js'

const SECRET = 's'.repeat(64)
const NOW = 1_800_000_000_000
const EMAIL = 'anna@example.org'

/** Speicher wie im Tool: jede Methode ist eine einzige, unteilbare Anweisung. */
function memoryStore(record: LoginCodeRecord) {
  const row = { ...record, attempts: 0, used: false }
  const store: LoginCodeStore = {
    async countAttempt({ browserHash, purpose, now, maxAttempts }) {
      if (row.used || row.browserHash !== browserHash || row.purpose !== purpose || row.expiresAt <= now || row.attempts >= maxAttempts) return null
      row.attempts++
      return { email: row.email, codeHash: row.codeHash, attempts: row.attempts }
    },
    async consume({ browserHash }) {
      if (row.used || row.browserHash !== browserHash) return false
      row.used = true
      return true
    }
  }
  return { row, store }
}

const start = () => {
  const created = createLoginCode(SECRET, { email: EMAIL, purpose: 'login' }, { now: NOW })
  return { ...created, ...memoryStore(created.record) }
}
const wrongFor = (code: string) => (code === '000000' ? '000001' : '000000')

test('Code: sechs Ziffern, in der Datenbank weder Code noch Browser-Geheimnis', () => {
  const { code, browserToken, record } = createLoginCode(SECRET, { email: EMAIL, purpose: 'login' }, { now: NOW })
  assert.match(code, /^\d{6}$/)
  assert.ok(!JSON.stringify(record).includes(browserToken))
  assert.match(record.codeHash, /^[0-9a-f]{64}$/)
  assert.equal(record.expiresAt.getTime(), NOW + LOGIN_CODE_TTL_MS)
  // Länger als 10 Minuten geht nicht.
  assert.equal(createLoginCode(SECRET, { email: EMAIL, purpose: 'login' }, { now: NOW, ttlMs: 86_400_000 }).record.expiresAt.getTime(), NOW + LOGIN_CODE_TTL_MS)
})

test('Einlösen klappt einmal, danach nicht mehr', async () => {
  const { code, browserToken, store } = start()
  const input = { purpose: 'login', browserToken, code: formatLoginCode(code) }
  assert.deepEqual(await redeemLoginCode(SECRET, input, store, { now: NOW + 1000 }), { ok: true, email: EMAIL })
  assert.deepEqual(await redeemLoginCode(SECRET, input, store, { now: NOW + 1000 }), { ok: false, reason: 'expired' })
})

test('Nur im anfordernden Browser, nur für seinen Zweck, nur 10 Minuten, nur mit dem Geheimnis des Servers', async () => {
  const { code, browserToken, row, store } = start()
  const at = { now: NOW + 1000 }
  const other = createLoginCode(SECRET, { email: EMAIL, purpose: 'login' }).browserToken
  assert.deepEqual(await redeemLoginCode(SECRET, { purpose: 'login', browserToken: other, code }, store, at), { ok: false, reason: 'expired' })
  assert.deepEqual(await redeemLoginCode(SECRET, { purpose: 'login', browserToken: undefined, code }, store, at), { ok: false, reason: 'expired' })
  assert.deepEqual(await redeemLoginCode(SECRET, { purpose: 'email-change', browserToken, code }, store, at), { ok: false, reason: 'expired' })
  assert.deepEqual(await redeemLoginCode(SECRET, { purpose: 'login', browserToken, code }, store, { now: NOW + LOGIN_CODE_TTL_MS }), { ok: false, reason: 'expired' })
  assert.equal(row.attempts, 0)
  assert.deepEqual(await redeemLoginCode('x'.repeat(64), { purpose: 'login', browserToken, code }, store, at), { ok: false, reason: 'wrong', attemptsLeft: 4 })
  // Die Zeile einer anderen Adresse unterzuschieben hilft nicht: Die Adresse steckt im HMAC.
  row.email = 'mallory@example.org'
  assert.equal((await redeemLoginCode(SECRET, { purpose: 'login', browserToken, code }, store, at)).ok, false)
  row.email = EMAIL
  assert.equal((await redeemLoginCode(SECRET, { purpose: 'login', browserToken, code }, store, at)).ok, true)
})

test('Nach fünf falschen Versuchen gilt auch der richtige Code nicht mehr', async () => {
  const { code, browserToken, store } = start()
  const left: number[] = []
  for (let i = 0; i < LOGIN_CODE_MAX_ATTEMPTS; i++) {
    const result = await redeemLoginCode(SECRET, { purpose: 'login', browserToken, code: wrongFor(code) }, store, { now: NOW })
    if (!result.ok && result.reason === 'wrong') left.push(result.attemptsLeft)
  }
  assert.deepEqual(left, [4, 3, 2, 1, 0])
  assert.deepEqual(await redeemLoginCode(SECRET, { purpose: 'login', browserToken, code }, store, { now: NOW }), { ok: false, reason: 'expired' })
})

test('Gleichzeitig: höchstens fünf Vergleiche, der richtige Code wird nur einmal eingelöst', async () => {
  const guess = start()
  const guesses = await Promise.all(Array.from({ length: 40 }, () =>
    redeemLoginCode(SECRET, { purpose: 'login', browserToken: guess.browserToken, code: wrongFor(guess.code) }, guess.store, { now: NOW })))
  assert.equal(guesses.filter(r => !r.ok && r.reason === 'wrong').length, LOGIN_CODE_MAX_ATTEMPTS)
  const right = start()
  const results = await Promise.all(Array.from({ length: 5 }, () =>
    redeemLoginCode(SECRET, { purpose: 'login', browserToken: right.browserToken, code: right.code }, right.store, { now: NOW })))
  assert.equal(results.filter(r => r.ok).length, 1)
})

test('Vertippt (keine sechs Ziffern) kostet keinen Versuch', async () => {
  const { browserToken, row, store } = start()
  for (const code of ['', '12345', '1234567', '12345a', '١٢٣٤٥٦']) {
    assert.deepEqual(await redeemLoginCode(SECRET, { purpose: 'login', browserToken, code }, store, { now: NOW }), { ok: false, reason: 'malformed' })
  }
  assert.equal(row.attempts, 0)
  assert.equal(normalizeLoginCode(' 012-345 '), '012345')
})

test('Ohne brauchbares Geheimnis geht nichts', async () => {
  assert.throws(() => createLoginCode(undefined, { email: EMAIL, purpose: 'login' }), /Geheimnis/)
  assert.throws(() => createLoginCode('kurz', { email: EMAIL, purpose: 'login' }), /Geheimnis/)
  await assert.rejects(redeemLoginCode('', { purpose: 'login', browserToken: 'x', code: '123456' }, start().store), /Geheimnis/)
})
