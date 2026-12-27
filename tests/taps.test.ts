import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { syncCoins, countryBoard } from '../cloudflare/coins.ts'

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
