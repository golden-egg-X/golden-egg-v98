import { test } from 'node:test'
import assert from 'node:assert/strict'
import { levelNeed, rawLevel, progressOf, raiseLevel, MAX_LEVEL } from '../frontend/src/reward.ts'

test('game level costs follow the agreed scheme', () => {
  assert.equal(levelNeed(1), 10_000) // 1 -> 2
  assert.equal(levelNeed(2), 25_000) // 2 -> 3
  assert.equal(levelNeed(99), 29_998_000) // 99 -> 100
})

test('raw level is driven by cumulative game ♤', () => {
  assert.equal(rawLevel(0), 1)
  assert.equal(rawLevel(9_999), 1)
  assert.equal(rawLevel(10_000), 2)
  assert.equal(rawLevel(10_000 + 25_000), 3)
  assert.equal(rawLevel(1e15), MAX_LEVEL)
})

test('at most one level per day, even after a big jump', () => {
  // 3 darajaga yetarli ♤ bor, lekin bugun bitta ko'tarilgan
  let s = raiseLevel(1, undefined, 40_000, '2026-12-30')
  assert.deepEqual([s.glvl, s.up], [2, true])
  s = raiseLevel(s.glvl, s.glvlDay, 40_000, '2026-12-30')
  assert.deepEqual([s.glvl, s.up], [2, false])
  s = raiseLevel(s.glvl, s.glvlDay, 40_000, '2026-12-31')
  assert.deepEqual([s.glvl, s.up], [3, true])
})

test('shown progress stays within the current level', () => {
  const p = progressOf(40_000, 2) // level 2 ko'rsatilgan, jami darajadan oshib ketgan
  assert.equal(p.rest, p.need)
  assert.equal(p.part, 1)
  const q = progressOf(12_000, 2)
  assert.equal(q.rest, 2_000)
  assert.equal(q.need, 25_000)
})
