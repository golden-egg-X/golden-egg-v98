import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { syncCoins, countryBoard, createCountry, named } from '../cloudflare/coins.ts'
import { playGame } from '../cloudflare/games.ts'

function setup() {
  const sql = new DatabaseSync(':memory:')
  for (const f of fs.readdirSync('cloudflare/migrations').sort()) sql.exec(fs.readFileSync(`cloudflare/migrations/${f}`, 'utf8'))
  sql.exec('PRAGMA foreign_keys = OFF')
  const db = { prepare: (q: string) => ({ bind: (...a: any[]) => ({
    first: async () => sql.prepare(q).get(...a) ?? null,
    all: async () => ({ results: sql.prepare(q).all(...a) }),
    run: async () => ({ meta: { changes: Number(sql.prepare(q).run(...a).changes) } }),
  }) }) }
  return Object.assign(db, { sql })
}

test("inviter gets 5% of a friend's earnings and the friend's balance is not reduced", async t => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.parse('2027-01-05T10:00:00Z') })
  const db = setup()
  db.sql.exec("INSERT INTO users (telegram_id, first_name, referred_by) VALUES (1, 'inviter', NULL), (2, 'friend', 1)")
  await syncCoins(db, 2, null)
  t.mock.timers.tick(2000)
  const friend = await syncCoins(db, 2, { taps: 200 })
  const earned = friend!.earned
  assert.ok(earned > 0)
  const friendCoins = friend!.coins
  // Inviter syncs later: receives the 5% share.
  const inviter = await syncCoins(db, 1, null)
  assert.equal(inviter!.coins, Math.floor(earned * 0.05))
  // The friend's own balance is unchanged by the payment.
  assert.equal((await syncCoins(db, 2, null))!.coins, friendCoins)
  // Syncing again pays nothing new.
  t.mock.timers.tick(61_000)
  assert.equal((await syncCoins(db, 1, null))!.coins, Math.floor(earned * 0.05))
})

test('burst taps are limited by time', async t => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.parse('2027-01-05T10:00:00Z') })
  const db = setup()
  await syncCoins(db, 1, null)
  t.mock.timers.tick(2000)
  const w = await syncCoins(db, 1, { taps: 100000 })
  assert.equal(w!.taps, 30)
})

test('parallel requests cannot count the same time twice', async t => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.parse('2027-01-05T10:00:00Z') })
  const db = setup()
  await syncCoins(db, 1, null)
  t.mock.timers.tick(2000)
  const both = await Promise.all([syncCoins(db, 1, { taps: 30 }), syncCoins(db, 1, { taps: 30 })])
  assert.equal(both.filter(Boolean).length, 1)
})

test('a long offline queue cannot exceed the energy', async t => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.parse('2027-01-05T10:00:00Z') })
  const db = setup()
  await syncCoins(db, 1, null)
  t.mock.timers.tick(86_400_000)
  const w = await syncCoins(db, 1, { taps: 2000 })
  assert.equal(w!.taps, 500)
})

test('players join a country and are summed', async () => {
  const db = setup()
  for (const id of [1, 2]) {
    db.sql.prepare("INSERT INTO users (telegram_id, first_name) VALUES (?, 'a')").run(id)
    await syncCoins(db, id, { taps: 0, action: 'country:UZ' })
  }
  const rows = await countryBoard(db) as any[]
  assert.deepEqual([rows[0].code, rows[0].players], ['UZ', 2])
})

test('the weekly country war counts new coins and restarts on Monday', async t => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.parse('2027-01-05T10:00:00Z') })
  const db = setup()
  db.sql.prepare("INSERT INTO users (telegram_id, first_name) VALUES (1, 'a')").run()
  await syncCoins(db, 1, { taps: 0, action: 'country:TR' })
  t.mock.timers.tick(2000)
  await syncCoins(db, 1, { taps: 20 })
  assert.ok((await countryBoard(db) as any[])[0].week >= 20)
  t.mock.timers.tick(7 * 86_400_000)
  assert.equal((await countryBoard(db) as any[])[0].week, 0)
})

test('the winning country is rewarded once, idle players are not', async t => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.parse('2027-01-05T10:00:00Z') })
  const db = setup()
  for (const id of [1, 2]) {
    db.sql.prepare("INSERT INTO users (telegram_id, first_name) VALUES (?, 'a')").run(id)
    await syncCoins(db, id, { taps: 0, action: 'country:KZ' })
  }
  const row = db.sql.prepare('SELECT data FROM coin_wallets WHERE user_id = 1').get() as any
  const w = JSON.parse(row.data); w.total += 5000
  db.sql.prepare('UPDATE coin_wallets SET data = ? WHERE user_id = 1').run(JSON.stringify(w))
  t.mock.timers.tick(7 * 86_400_000)
  const won = await syncCoins(db, 1, null) as any
  assert.equal(won.warPaid, '2027-01-04')
  const total = won.total
  t.mock.timers.tick(61_000)
  assert.ok((await syncCoins(db, 1, null))!.total < total + 10_000)
  assert.equal(((await syncCoins(db, 2, null)) as any).warPaid, undefined)
})

test('a player founds one country and others join it', async () => {
  const db = setup()
  for (const id of [1, 2]) db.sql.prepare("INSERT INTO users (telegram_id, first_name) VALUES (?, 'a')").run(id)
  assert.equal(await createCountry(db, 1, '<b>'), 'bad')
  assert.equal(await createCountry(db, 1, 'Oltin Yurt'), 'ok')
  assert.equal(await createCountry(db, 1, 'Boshqa'), 'owned')
  assert.equal(await createCountry(db, 2, 'oltin yurt'), 'taken')
  await syncCoins(db, 2, { taps: 0, action: 'country:X1' })
  const [top] = await named(db, await countryBoard(db) as any[])
  assert.deepEqual([top.code, top.name, (top as any).players], ['X1', 'Oltin Yurt', 2])
})

test('a resent tap batch is counted once', async t => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.parse('2027-01-05T10:00:00Z') })
  const db = setup()
  await syncCoins(db, 1, null)
  t.mock.timers.tick(5000)
  const a = await syncCoins(db, 1, { taps: 20, batch: 'x1' })
  t.mock.timers.tick(5000)
  const b = await syncCoins(db, 1, { taps: 20, batch: 'x1' })
  assert.equal(a!.taps, 20)
  assert.equal(b!.taps, 20)
})

test('accepted taps are reported; a resent batch repeats the same count and over-rate taps stay with the phone', async t => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.parse('2027-01-05T10:00:00Z') })
  const db = setup()
  await syncCoins(db, 1, null)
  t.mock.timers.tick(2000)
  const first = await syncCoins(db, 1, { taps: 100000, batch: 'p1' })
  assert.equal(first!.applied, 30)
  const again = await syncCoins(db, 1, { taps: 100000, batch: 'p1' })
  assert.equal(again!.applied, 30)
  assert.equal(again!.taps, 30)
  assert.equal((await syncCoins(db, 1, { taps: 50, batch: 'p2' }))!.applied, 0)
})

test('a lost game answer repeats the round result and pays nothing twice', async t => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.parse('2027-01-05T10:00:00Z') })
  const db = setup()
  await syncCoins(db, 1, null)
  assert.deepEqual(await playGame(db, 1, { game: 'hunter' }), { reward: 0, left: 3 })
  t.mock.timers.tick(10_000)
  assert.deepEqual(await playGame(db, 1, { game: 'hunter', score: 3 }), { reward: 150, left: 2 })
  const before = (await syncCoins(db, 1, null))!.total
  assert.deepEqual(await playGame(db, 1, { game: 'hunter', score: 3 }), { reward: 150, left: 2 })
  assert.equal((await syncCoins(db, 1, null))!.total, before)
})
