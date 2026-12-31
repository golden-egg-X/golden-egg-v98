import { say } from './gameText'
import { storyLink } from './storyLink'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { t, getLang } from './i18n'
import { runReward, progressOf } from './reward'
import { cachedWallet } from './TapHome'
import { drawCard, type Stats } from './card'
import { fx as wow } from './fx'

export type Play = (body: { game?: string; score?: number; bonus?: number; card?: string }) => Promise<unknown>
export type Id = 'dragon' | 'hunter' | 'piano' | 'ninja'
type C = CanvasRenderingContext2D
type G = { score: number; bonus?: number; step: (c: C, dt: number) => boolean; down?: (x: number, y: number) => void; move?: (x: number, y: number) => void }

const GOLD = '#FFD36A', rnd = Math.random
// Gradients are built once per colour pair and width, then reused: nothing new is allocated each frame.
const grads = new WeakMap<C, Map<string, CanvasGradient>>()
const box = (c: C, x: number, y: number, w: number, h: number, a: string, b: string) => {
  if (a === b) { c.fillStyle = a; c.fillRect(x, y, w, h); return }
  let cache = grads.get(c); if (!cache) grads.set(c, cache = new Map())
  const key = a + b + Math.round(w)
  let g = cache.get(key)
  if (!g) {
    // The progress bar changes width while playing: keep the cache small.
    if (cache.size > 64) cache.clear()
    g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, a); g.addColorStop(1, b); cache.set(key, g)
  }
  c.translate(x, 0); c.fillStyle = g; c.fillRect(0, y, w, h); c.translate(-x, 0)
}
const dot = (c: C, x: number, y: number, r: number, col: string) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill() }
const shape = (c: C, col: string, p: number[]) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill() }

function dragon(W: number, H: number): G {
  let y = H / 2, v = 0, t = 0, next = 0, live = false
  let gates: { x: number; y: number; done?: boolean }[] = []
  const x = W * .25
  let gap = Math.max(230, H * .34)
  type Item = { x: number; y: number; k: number; got?: boolean }
  let items: Item[] = [], mult = 1, until = 0, count = 0, pop = 0
  const tail: number[] = []
  let orb: { x: number; y: number } | null = null, shield = false, safe = 0, gatesMade = 0
  const g: G = {
    score: 0, bonus: 0, down: () => { live = true; v = -H * .46; wow.burst(x - 24, y + 8, '#FF9A3D', 4) },
    step(c, dt) {
      t += dt; gap = Math.max(170, H * .27, Math.max(230, H * .34) - g.score * 7)
      if (live) {
        v = Math.min(H * .65, v + H * 1.3 * dt); y += v * dt; next -= dt
        if (next <= 0) {
          const gy = H * .2 + rnd() * H * .6, from = gates.length ? gates[gates.length - 1].y : y
          gates.push({ x: W + 40, y: gy }); next = 1.7
          if (++gatesMade % 7 === 0 && !shield) orb = { x: W + 40 + W * .2, y: gy }
          for (let i = -1; i <= 1; i++) items.push({ x: W + 40 + i * 24, y: gy, k: 0 })
          // Darvozalar orasidagi ♤ yo'li; har 5-darvozada omadli X (bonus yo'q paytda).
          const lucky = ++count % 5 === 0 && performance.now() > until
          const r = rnd(), k = r < .6 ? 5 : r < .85 ? 10 : r < .95 ? 15 : 20
          items.push({ x: W + 40 - W * .36, y: (from + gy) / 2, k: lucky ? k : 0 })
        }
      }
      for (const p of gates) {
        p.x -= W * .42 * dt
        box(c, p.x - 30, 0, 60, p.y - gap / 2, '#5A1830', '#FF4B5C'); box(c, p.x - 30, p.y + gap / 2, 60, H, '#5A1830', '#FF4B5C')
        box(c, p.x - 36, p.y - gap / 2 - 12, 72, 12, '#B8862B', GOLD); box(c, p.x - 36, p.y + gap / 2, 72, 12, '#B8862B', GOLD)
        if (!p.done && p.x < x) { p.done = true; g.score++; wow.text(x + 50, y - 30, '+1') }
      }
      gates = gates.filter(p => p.x > -50)
      const on = performance.now() < until
      if (!on) mult = 1
      c.textAlign = 'center'; c.textBaseline = 'middle'
      for (const o of items) {
        if (live) o.x -= W * .42 * dt
        // Bonus paytida yaqin ♤ ajdarga tortiladi.
        if (on && !o.k && Math.hypot(o.x - x, o.y - y) < 110) { o.x += (x - o.x) * Math.min(1, dt * 8); o.y += (y - o.y) * Math.min(1, dt * 8) }
        if (Math.hypot(o.x - x, o.y - y) < (o.k ? 40 : 32)) {
          o.got = true; wow.burst(o.x, o.y, o.k ? '#FF4B5C' : '#FFD36A', o.k ? 24 : 6)
          if (o.k) { mult = o.k; until = performance.now() + 30000; pop = 1.2 } else g.bonus! += mult
        }
        const r = o.k ? 22 + Math.sin(t * 8) * 3 : 11
        dot(c, o.x, o.y, r + 3, o.k ? '#FFF1C4' : '#B8862B'); dot(c, o.x, o.y, r, o.k ? '#FF4B5C' : GOLD)
        c.fillStyle = o.k ? '#fff' : '#5A1830'; c.font = `900 ${o.k ? 17 : 15}px system-ui`; c.fillText(o.k ? `${o.k}x` : '♤', o.x, o.y + 1)
      }
      items = items.filter(o => !o.got && o.x > -30)
      if (on) {
        const left = (until - performance.now()) / 1000
        c.strokeStyle = GOLD; c.lineWidth = 3; c.beginPath(); c.arc(x, y - 6, 46, -1.57, -1.57 + 6.283 * left / 30); c.stroke()
        c.fillStyle = GOLD; c.font = '900 24px system-ui'; c.fillText(`${mult}x · ${Math.ceil(left)}`, W / 2, H * .22)
      }
      if (pop > 0) { pop -= dt; c.fillStyle = '#FFF1C4'; c.font = '900 64px system-ui'; c.fillText(`${mult}x`, W / 2, H * .34) }
      c.textBaseline = 'alphabetic'
      const f = Math.sin(t * 12) * 16
      if (live && dt) { tail.unshift(y); tail.length = Math.min(tail.length, 14) }
      tail.forEach((ty, i) => dot(c, x - 34 - i * 9, ty + 6, 8 - i * .5, `rgba(255,154,61,${.6 - i * .04})`))
      shape(c, '#B8862B', [x - 4, y, x - 30, y - 26 - f, x + 10, y - 6])
      shape(c, GOLD, [x - 36, y + 10, x - 12, y - 8, x + 14, y - 10, x + 30, y - 2, x + 14, y + 10, x - 10, y + 10])
      shape(c, GOLD, [x + 14, y - 8, x + 12, y - 22, x + 22, y - 8])
      shape(c, '#FFF1C4', [x - 2, y, x - 18, y - 30 - f, x + 16, y - 2]); dot(c, x + 19, y - 3, 2.5, '#0E0609')
      if (y < 14) { y = 14; v = Math.max(0, v) }
      safe -= dt
      if (orb) {
        orb.x -= W * .42 * dt
        dot(c, orb.x, orb.y, 16, '#9FE7FF55'); dot(c, orb.x, orb.y, 9, '#9FE7FF')
        if (Math.hypot(orb.x - x, orb.y - y) < 36) { shield = true; wow.text(x + 40, y - 40, say('QALQON', 'ЩИТ', 'SHIELD'), '#9FE7FF'); orb = null }
        else if (orb.x < -30) orb = null
      }
      if (shield || safe > 0) { c.strokeStyle = '#9FE7FF'; c.lineWidth = 3; c.beginPath(); c.arc(x, y - 6, 38, 0, 7); c.stroke() }
      const crash = y > H || (safe <= 0 && gates.some(p => Math.abs(p.x - x) < 42 && Math.abs(p.y - y) > gap / 2 - 7))
      if (!crash) return false
      if (!shield) return true
      shield = false; safe = 1.6; if (y > H) { y = H - 40; v = -H * .5 }
      wow.burst(x, y, '#9FE7FF', 30); wow.shake(14); return false
    },
  }
  return g
}

function hunter(W: number, H: number): G {
  let x = W / 2, t = 0, fire = 0, wave = 0, bossIn = 25, level = 0, lives = 3, safe = 0, drop = 0
  type F = { x: number; y: number; r: number; hp: number; v: number; p: number; boss?: boolean }
  let shots: { x: number; y: number; vx: number }[] = [], foes: F[] = [], bombs: { x: number; y: number }[] = []
  const y = H - 110
  let coins: { x: number; y: number; v: number; got?: boolean }[] = [], power = 1, up = 0
  let heart: { x: number; y: number } | null = null
  const hit = () => { if (safe <= 0) { lives--; safe = 1.5; wow.shake(16) } }
  const g: G = {
    score: 0, bonus: 0, down: a => { x = a }, move: a => { x = a },
    step(c, dt) {
      t += dt; fire -= dt; wave -= dt; bossIn -= dt; drop -= dt; safe -= dt
      const boss = foes.find(f => f.boss)
      // Bosqich har 20 soniyada qiyinlashadi; kema boss va vaqt bilan kuchayadi.
      const stage = Math.floor(t / 20), next = Math.min(5, 1 + level + Math.floor(t / 30))
      if (next > power) { power = next; up = 1.5 }
      const worth = Math.min(6, power + Math.floor(t / 90))
      if (fire <= 0) { fire = .2 - power * .016; for (const vx of [[0], [-35, 35], [-90, 0, 90], [-110, -35, 35, 110], [-160, -80, 0, 80, 160]][power - 1]) shots.push({ x, y: y - 26, vx }) }
      // To‘da: qator, "V" yoki qiya saf
      if (!boss && bossIn > 0 && wave <= 0) {
        const n = Math.min(10, 6 + level * 2), kind = Math.floor(rnd() * 3), step = (W - 60) / (n - 1)
        for (let i = 0; i < n; i++) foes.push({ x: 30 + i * step, y: -20 - (kind === 1 ? Math.abs(i - n / 2) * 24 : kind === 2 ? i * 22 : 0), r: 13, hp: 1 + Math.min(3, Math.floor(stage / 3)), v: H * Math.min(.3, .12 + stage * .013), p: i * .6 })
        wave = Math.max(1, 1.8 - stage * .08)
      }
      if (!boss && bossIn <= 0) { foes.push({ x: W / 2, y: -70, r: 56, hp: 40 + level * 30, v: H * .12, p: 0, boss: true }); drop = 2 }
      if (boss && drop <= 0) { for (let i = -1; i <= 1; i++) bombs.push({ x: boss.x + i * 38, y: boss.y + 40 }); drop = Math.max(.6, 1.2 - level * .15) }
      for (const s of shots) {
        s.y -= H * 1.1 * dt; s.x += s.vx * dt; c.fillStyle = GOLD; c.fillRect(s.x - 2, s.y, 4, 12)
        const f = foes.find(f => f.hp > 0 && f.y > 0 && Math.hypot(f.x - s.x, f.y - s.y) < f.r + 3)
        if (f) { s.y = -99; if (!--f.hp) { g.score += f.boss ? 10 : 1
          wow.burst(f.x, f.y, '#FF4B5C', f.boss ? 40 : 7); if (f.boss) { wow.shake(18); heart = { x: f.x, y: f.y } }
          if (f.boss) for (let i = 0; i < 10; i++) coins.push({ x: f.x + (i - 4.5) * 22, y: f.y + (i % 2) * 24, v: worth })
          else if (rnd() < .25 + power * .09) coins.push({ x: f.x, y: f.y, v: worth }); if (f.boss) { level++; bossIn = 25; bombs = [] } } }
      }
      for (const f of foes) {
        if (f.boss) { f.y = Math.min(H * .22, f.y + f.v * dt); f.p += dt; f.x = W / 2 + Math.sin(f.p) * (W / 2 - 60) }
        else { f.y += f.v * dt; f.x += Math.sin(t * 2.5 + f.p) * 40 * dt }
        if (f.hp <= 0) continue
        dot(c, f.x, f.y, f.r, '#7A1F3D'); dot(c, f.x, f.y, f.r * .62, '#FF4B5C')
        dot(c, f.x - f.r * .3, f.y, f.r * .18, GOLD); dot(c, f.x + f.r * .3, f.y, f.r * .18, GOLD)
        if (!f.boss && f.hp > 1) { c.strokeStyle = '#C8DCFF'; c.lineWidth = f.hp; c.beginPath(); c.arc(f.x, f.y, f.r + 3, 0, 7); c.stroke() }
        if (f.boss) box(c, f.x - 50, f.y - 72, 100 * f.hp / (40 + level * 30), 6, GOLD, '#FF4B5C')
        if (Math.hypot(f.x - x, f.y - y) < f.r + 16) { hit(); if (!f.boss) f.hp = 0 }
      }
      for (const o of coins) {
        const d = Math.hypot(x - o.x, y - o.y), k = Math.min(1, dt * 7)
        // Magnit: kema kuchaygan sari ♤ uzoqroqdan tortiladi.
        if (d < 50 + power * 40) { o.x += (x - o.x) * k; o.y += (y - o.y) * k } else o.y += H * .2 * dt
        if (d < 30) { o.got = true; g.bonus! += o.v }
        dot(c, o.x, o.y, 10, '#B8862B'); dot(c, o.x, o.y, 8, GOLD)
        c.fillStyle = '#5A1830'; c.textAlign = 'center'; c.font = '900 12px system-ui'; c.fillText('♤', o.x, o.y + 4)
      }
      coins = coins.filter(o => !o.got && o.y < H + 20)
      if (heart) {
        heart.y += H * .18 * dt; dot(c, heart.x, heart.y, 15, '#FF4B5C'); c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '900 18px system-ui'; c.fillText('+1', heart.x, heart.y + 6)
        if (Math.hypot(heart.x - x, heart.y - y) < 36) { lives = Math.min(5, lives + 1); wow.burst(x, y, '#FF4B5C', 20); heart = null }
        else if (heart.y > H) heart = null
      }
      if (up > 0) { up -= dt; c.fillStyle = '#FFF1C4'; c.textAlign = 'center'; c.font = '900 28px system-ui'; c.fillText(`${say('KEMA KUCHAYDI', 'КОРАБЛЬ УСИЛЕН', 'SHIP UPGRADED')} · ${power}`, W / 2, H * .4) }
      for (const b of bombs) {
        b.y += H * .38 * dt; dot(c, b.x, b.y, 7, '#FF9A3D')
        if (Math.hypot(b.x - x, b.y - y) < 20) { b.y = H + 99; hit() }
      }
      shots = shots.filter(s => s.y > -20); foes = foes.filter(f => f.hp > 0 && f.y < H + 30); bombs = bombs.filter(b => b.y < H)
      if (safe <= 0 || Math.floor(t * 10) % 2) { shape(c, '#6EA0FF', [x - 30, y + 22, x, y - 8, x + 30, y + 22]); shape(c, '#E8F0FF', [x, y - 30, x + 11, y + 20, x - 11, y + 20]); dot(c, x, y + 27, 5 + rnd() * 3, GOLD) }
      for (let i = 0; i < lives; i++) dot(c, 22 + i * 22, H - 28, 7, '#FF4B5C')
      return lives <= 0
    },
  }
  return g
}

// Pianino: plitkalar tezlashib tushadi; o'tkazib yuborsangiz yoki bo'sh qatorga bossangiz o'yin tugaydi.
let audio: AudioContext | null = null
const muted = () => { try { return localStorage.getItem('ge-mute') === '1' } catch { return false } }
let quiet = muted()
const tone = (hz: number) => {
  if (quiet) return
  try {
    audio ??= new AudioContext(); void audio.resume()
    const o = audio.createOscillator(), v = audio.createGain(), n = audio.currentTime
    o.type = 'triangle'; o.frequency.value = hz; v.gain.setValueAtTime(.25, n); v.gain.exponentialRampToValueAtTime(.001, n + .5)
    o.connect(v).connect(audio.destination); o.start(n); o.stop(n + .5)
  } catch { /* ovozsiz davom etadi */ }
}
function piano(W: number, H: number): G {
  const lw = W / 4, th = H * .24, NOTES = [262, 294, 330, 392, 440, 523, 587, 659]
  let tiles: { l: number; y: number; hit?: boolean }[] = [], t = 0, note = 3, over = false, bad = -1
  const worth = () => Math.min(5, Math.floor(t / 20))
  const g: G = {
    score: 0, bonus: 0,
    down(a) {
      const first = tiles.find(p => !p.hit), l = Math.min(3, Math.floor(a / lw))
      if (!first || first.y + th < 0 || over) return
      if (first.l !== l) { bad = l; over = true; tone(90); return }
      first.hit = true; g.score++; g.bonus! += worth()
      wow.burst(l * lw + lw / 2, Math.min(H - 40, first.y + th), '#FFD36A', 9)
      if (g.score % 25 === 0) { wow.text(W / 2, H * .35, `${g.score} ${say('ZO‘R!', 'ОТЛИЧНО!', 'GREAT!')}`); wow.shake(6) }
      note = Math.max(0, Math.min(7, note + (rnd() < .5 ? -1 : 1))); tone(NOTES[note])
    },
    step(c, dt) {
      t += dt
      const v = H * (.42 + t * .011)
      for (const p of tiles) p.y += v * dt
      while (!tiles.length || tiles[tiles.length - 1].y > 0) {
        const last = tiles[tiles.length - 1]
        tiles.push({ l: ((last?.l ?? 0) + 1 + Math.floor(rnd() * 3)) % 4, y: (last?.y ?? H * .35) - th })
      }
      for (let i = 1; i < 4; i++) box(c, i * lw - 1, 0, 2, H, '#ffffff22', '#ffffff22')
      // Har 20 soniyada plitka rangi almashadi.
      const [dark, lite] = [['#B8862B', GOLD], ['#2B6CB8', '#6AD0FF'], ['#8A2BB8', '#D98CFF'], ['#B82B55', '#FF8CA8']][Math.floor(t / 20) % 4]
      for (const p of tiles) {
        box(c, p.l * lw + 3, p.y + 2, lw - 6, th - 4, p.hit ? '#FFD36A33' : dark, p.hit ? '#FFD36A55' : lite)
        if (!p.hit) box(c, p.l * lw + 3, p.y + th - 14, lw - 6, 8, '#FFF1C4', '#FFF1C4')
        if (!p.hit && p.y > H - 30) over = true
      }
      tiles = tiles.filter(p => p.y < H)
      if (bad >= 0) box(c, bad * lw, 0, lw, H, '#FF4B5C88', '#FF4B5C88')
      c.fillStyle = '#FFF1C4'; c.textAlign = 'center'; c.font = '800 18px system-ui'
      if (worth()) c.fillText(`+${worth()} ♤`, W / 2, H * .14)
      return over
    },
  }
  return g
}

// Tuxum ninja: barmoq bilan kesing. Bir surishda ko'p = kombo; har 25 ta kesish = olov rejimi.
function ninja(W: number, H: number): G {
  type E = { x: number; y: number; vx: number; vy: number; k: number; a: number; cut?: boolean; side?: number }
  let eggs: E[] = [], trail: { x: number; y: number; a: number }[] = [], drops: { x: number; y: number; vx: number; vy: number; a: number; col: string }[] = []
  let t = 0, next = .3, lives = 3, combo = 0, fire = 0, lx = 0, ly = 0, msg = '', msgT = 0, flash = 0, ice = 0
  const R = 34, G0 = H * .75
  const say2 = (m: string) => { msg = m; msgT = 1 }
  const burst = (x: number, y: number, col: string) => { for (let i = 0; i < 14; i++) drops.push({ x, y, vx: (rnd() - .5) * 360, vy: (rnd() - .7) * 360, a: 1, col }) }
  const slice = (e: E) => {
    e.cut = true
    if (e.k === 2) { wow.shake(18); lives--; flash = .5; combo = 0; burst(e.x, e.y, '#FF4B5C'); tone(80); e.y = H * 3; return }
    combo++; g.score++; tone(440 + Math.min(combo, 10) * 60)
    g.bonus! += Math.min(5, Math.floor(t / 20)) + (e.k === 1 ? 15 : 0) + (combo >= 3 ? combo : 0)
    if (combo >= 3) say2(`KOMBO ×${combo}`)
    if (e.k === 1) say2('+15 ♤')
    if (g.score % 25 === 0) { fire = 6; say2(say('OLOV REJIMI', 'ОГНЕННЫЙ РЕЖИМ', 'FRENZY')) }
    burst(e.x, e.y, e.k === 3 ? '#9FE7FF' : GOLD)
    if (e.k === 3) { ice = 4; say2(say('MUZLATISH', 'ЗАМОРОЗКА', 'FREEZE')) }
    eggs.push({ ...e, side: 1, vx: e.vx + 140 })
    e.side = -1; e.vx -= 140
  }
  const g: G = {
    score: 0, bonus: 0,
    down(x, y) { lx = x; ly = y; combo = 0; trail = [] },
    move(x, y) {
      const dx = x - lx, dy = y - ly, len = dx * dx + dy * dy
      if (len < 16) return
      for (const e of [...eggs]) {
        if (e.cut) continue
        const k = Math.max(0, Math.min(1, ((e.x - lx) * dx + (e.y - ly) * dy) / len))
        if (Math.hypot(lx + dx * k - e.x, ly + dy * k - e.y) < R + 8) slice(e)
      }
      trail.push({ x, y, a: .18 }); lx = x; ly = y
    },
    step(c, dt) {
      const slow = ice > 0 ? .45 : 1; ice -= dt
      t += dt; next -= dt * slow; fire -= dt; msgT -= dt; flash -= dt
      if (next <= 0) {
        const n = fire > 0 ? 2 : 1 + Math.floor(rnd() * Math.min(4, 1 + t / 20))
        for (let i = 0; i < n; i++) {
          const x = W * (.15 + rnd() * .7), r = rnd()
          const k = fire > 0 ? (r < .15 ? 1 : 0) : r < .07 ? 1 : r < .07 + Math.min(.25, .1 + t * .002) ? 2 : r > .96 ? 3 : 0
          eggs.push({ x, y: H + R, vx: (W / 2 - x) * .4 + (rnd() - .5) * 80, vy: -Math.sqrt(2 * G0 * H * (.6 + rnd() * .22)), k, a: rnd() * 6 })
        }
        next = fire > 0 ? .4 : Math.max(.8, 1.7 - t * .012)
      }
      for (const e of eggs) {
        e.vy += G0 * dt * slow; e.x += e.vx * dt * slow; e.y += e.vy * dt * slow; e.a += dt * 2
        c.save(); c.translate(e.x, e.y); c.rotate(e.a)
        if (e.side) { c.beginPath(); c.rect(e.side < 0 ? -60 : 2, -60, 58, 120); c.clip() }
        if (e.k === 2) { dot(c, 0, 0, R, '#FF4B5C'); dot(c, 0, 0, R - 5, '#14060A'); box(c, -16, -4, 32, 8, '#FF4B5C', '#FF4B5C'); box(c, -4, -16, 8, 32, '#FF4B5C', '#FF4B5C') }
        else {
          if (e.k === 1) dot(c, 0, 0, R + 16, '#FFD36A44')
          c.fillStyle = e.k === 1 ? GOLD : e.k === 3 ? '#9FE7FF' : '#F4EBDD'; c.beginPath(); c.ellipse(0, 0, R * .82, R * 1.08, 0, 0, 7); c.fill()
          dot(c, -R * .25, -R * .4, R * .18, '#ffffffcc')
        }
        c.restore()
        // Kesilmagan tuxum tushib ketsa, bitta jon ketadi.
        if (!e.cut && e.vy > 0 && e.y > H + R) { e.cut = true; if (e.k === 0) lives-- }
        if (ice > 0 && !e.cut) { c.strokeStyle = '#9FE7FF88'; c.lineWidth = 2; c.beginPath(); c.arc(e.x, e.y, R + 7, 0, 7); c.stroke() }
      }
      eggs = eggs.filter(e => e.y < H + R * 2)
      for (const d of drops) { d.vy += G0 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.a -= dt * 1.6; c.globalAlpha = Math.max(0, d.a); dot(c, d.x, d.y, 4, d.col) }
      drops = drops.filter(d => d.a > 0); c.globalAlpha = 1
      for (const p of trail) p.a -= dt
      trail = trail.filter(p => p.a > 0)
      c.strokeStyle = fire > 0 ? '#FF9A3D' : '#C8DCFF'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath()
      for (const p of trail) c.lineTo(p.x, p.y)
      c.stroke()
      if (msgT > 0) { c.fillStyle = '#FFF1C4'; c.textAlign = 'center'; c.font = '900 34px system-ui'; c.fillText(msg, W / 2, H * .28) }
      if (flash > 0) { c.fillStyle = '#FF4B5C55'; c.fillRect(0, 0, W, H) }
      for (let i = 0; i < lives; i++) dot(c, 22 + i * 22, H - 28, 7, '#FF4B5C')
      return lives <= 0
    },
  }
  return g
}

export { say }

export const INFO: Record<Id, { make: (W: number, H: number) => G; name: () => string; how: () => string }> = {
  piano: { make: piano, name: () => say('Pianino', 'Пианино', 'Piano'), how: () => say('Plitkalarga bosing. Bittasini ham o‘tkazib yubormang.', 'Нажимайте на плитки и не пропускайте.', 'Tap every tile. Miss none.') },
  ninja: { make: ninja, name: () => say('Tuxum ninja', 'Яичный ниндзя', 'Egg Ninja'), how: () => say('Tuxumlarni suring va kesing. Qizil bombaga tegmang. 3 ta jon.', 'Разрезайте яйца, не трогайте бомбы. 3 жизни.', 'Slice eggs, avoid bombs. 3 lives.') },
  dragon: { make: dragon, name: () => t('Ajdar parvozi'), how: () => t('Ekranga bosing — ajdar ko‘tariladi. Darvozalardan o‘ting.') },
  hunter: { make: hunter, name: () => t('Kosmik ovchi'), how: () => t('Barmoqni suring. Kema o‘zi otadi. 3 ta joningiz bor.') },
}

// Oxirgi ma'lum jami ♤ (daraja serverdagi shu qiymatdan hisoblanadi).
const savedTotal = () => { try { return Number(localStorage.getItem('ge-spade')) || 0 } catch { return 0 } }
const keepTotal = (n: number) => { try { localStorage.setItem('ge-spade', String(n)) } catch { /* xotira yopiq */ } }
// Serverning oxirgi darajasi: avval egg balansi keshidan, bo'lmasa o'yin keshidan.
const savedLevel = () => { try { return Math.max(cachedWallet()?.glvl ?? 1, Number(localStorage.getItem('ge-glvl')) || 1) } catch { return 1 } }
const keepLevel = (n: number) => { try { localStorage.setItem('ge-glvl', String(n)) } catch { /* xotira yopiq */ } }
const bestOf = (id: Id) => { try { return Number(localStorage.getItem(`ge-best-${id}`)) || 0 } catch { return 0 } }
const medalOf = (id: Id) => { try { return Math.min(3, Number(localStorage.getItem(`ge-medal-${id}`)) || 0) } catch { return 0 } }
// Fast scoring must not queue a vibration per point: that stutters on many phones.
let lastBuzz = 0
const buzz = (win?: boolean) => { if (win === undefined) { const now = performance.now(); if (now - lastBuzz < 90) return; lastBuzz = now } try { const h = (window as any).Telegram?.WebApp?.HapticFeedback; win === undefined ? h?.impactOccurred('light') : h?.notificationOccurred(win ? 'success' : 'error') } catch { /* eski Telegram */ } }
/** Telegram story muharririni o'yin rasmi bilan ochadi; eski Telegramda oddiy ulashish. */
async function brag(id: Id, level: number, score: number, stats: Stats | null, play: Play, cur: number, record: boolean) {
  const tg = (window as any).Telegram?.WebApp
  const text = `GOLDEN EGG · ${INFO[id].name()}: ${level ? say(`${level}-darajaga chiqdim! Natija: ${score}. Meni yenga olasizmi?`, `Мой уровень: ${level}! Результат: ${score}. Сможешь лучше?`, `I reached level ${level}! Score: ${score}. Can you beat me?`) : say(`Yangi rekordim: ${score}! Meni yenga olasizmi?`, `Мой новый рекорд: ${score}! Сможешь лучше?`, `My new record: ${score}! Can you beat me?`)}`
  const full = storyLink ? `${text}\n${storyLink}` : text
  if (tg?.shareToStory && tg.isVersionAtLeast?.('7.8')) {
    // Bosiladigan havola faqat Premium foydalanuvchilarda ishlaydi.
    const widget = storyLink && tg.initDataUnsafe?.user?.is_premium ? { widget_link: { url: storyLink, name: 'GOLDEN EGG' } } : {}
    let url = `/story/${id}.jpg`
    if (stats) try { url = (await play({ card: await drawCard(url, INFO[id].name(), cur, score, stats, record, storyLink) }) as { path: string }).path } catch { /* oddiy rasm qoladi */ }
    tg.shareToStory(window.location.origin + url, { text: full.slice(0, 200), ...widget })
  } else tg?.openTelegramLink?.(`https://t.me/share/url?url=${encodeURIComponent(storyLink || window.location.origin)}&text=${encodeURIComponent(text)}`)
}

const HINT: Record<Id, () => string> = {
  ninja: () => say('Tuxumlarni suring, bombaga tegmang', 'Режьте яйца, не бомбы', 'Slice eggs, not bombs'),
  piano: () => say('Tushayotgan plitkaga bosing', 'Нажимайте на плитки', 'Tap the falling tiles'),
  dragon: () => say('Uchish uchun bosib turmasdan bosing', 'Коротко нажимайте, чтобы лететь', 'Tap to fly'),
  hunter: () => say('Barmoqni chap-o‘ngga suring', 'Ведите пальцем влево-вправо', 'Drag left and right'),
}
const today = () => new Date().toISOString().slice(0, 10)
const leftOf = (id: Id) => { try { const [d, n] = (localStorage.getItem(`ge-left-${id}`) ?? '').split('|'); return d === today() ? Number(n) : 5 } catch { return 5 } }
const keepLeft = (id: Id, n: number) => { try { localStorage.setItem(`ge-left-${id}`, `${today()}|${n}`) } catch { /* xotira yopiq */ } }

// Hub summary, read-only: today's tries left, personal bests, the saved ♤ total and level.
const clampLeft = (n: number) => Number.isFinite(n) ? Math.max(0, Math.min(5, n)) : 5
export const hubStats = () => {
  const ids = Object.keys(INFO) as Id[]
  return {
    left: Object.fromEntries(ids.map(id => [id, clampLeft(leftOf(id))])) as Record<Id, number>,
    best: Object.fromEntries(ids.map(id => [id, bestOf(id)])) as Record<Id, number>,
    total: savedTotal(), level: savedLevel(),
  }
}

// Own confetti for a record: the shared .wow-confetti is switched off in the stylesheet.
function GameConfetti() {
  return <div className="gm-confetti" aria-hidden="true">{Array.from({ length: 28 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 7) * 0.06}s`, background: `hsl(${(i * 53) % 360} 90% 62%)` }} />)}</div>
}

export function GameScreen({ id, play, close }: { id: Id; play: Play; close: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const [phase, setPhase] = useState<'intro' | 'play' | 'end'>('intro')
  const [score, setScore] = useState(0)
  const [note, setNote] = useState('')
  const info = INFO[id]
  const [total, setTotal] = useState(savedTotal), [glvl, setGlvl] = useState(savedLevel), [won, setWon] = useState(0)
  const { level, rest, need, part } = progressOf(total, glvl)
  const [record, setRecord] = useState(false), [mute, setMute] = useState(muted)
  const toggleSound = () => { quiet = !mute; setMute(quiet); try { localStorage.setItem('ge-mute', quiet ? '1' : '0') } catch { /* xotira yopiq */ } }
  const [stats, setStats] = useState<Stats | null>(null), [busy, setBusy] = useState(false)
  const round = useRef(0)
  // O'yin tugagan zahoti tez bosayotgan barmoq "Yana o'ynash"ni bosib yubormasin.
  const [ready, setReady] = useState(true)
  useEffect(() => {
    if (phase !== 'end') return
    setReady(false)
    const timer = window.setTimeout(() => setReady(true), 700)
    return () => window.clearTimeout(timer)
  }, [phase])
  const started = useRef<Promise<unknown>>(Promise.resolve())
  // Visual feedback only: the score pops, the screen shakes on game over, a record bursts into confetti.
  const liveEl = useRef<HTMLElement>(null)
  const numEl = useRef<HTMLSpanElement>(null), flashEl = useRef<HTMLDivElement>(null)
  const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

  const start = async () => {
    setBusy(true); setNote('')
    if (!quiet) try { audio ??= new AudioContext(); void audio.resume() } catch { /* ovozsiz */ }
    try {
      await started.current
      const r = await play({ game: id }) as { locked?: boolean; total?: number; level?: number }
      if (r.total !== undefined) { keepTotal(r.total); setTotal(r.total); if (r.level) { keepLevel(r.level); setGlvl(r.level) } }
      if (r.locked) keepLeft(id, 0)
      if (r.locked) setNote(say('Bugungi 5 ta urinish tugadi. Ertaga qayting!', '5 попыток на сегодня закончились.', 'All 5 tries used today.'))
      else { setScore(0); setWon(0); setRecord(false); setStats(null); setPhase('play') }
    } catch { setNote(say('Aloqa yo‘q. Qayta urining.', 'Нет связи.', 'No connection.')) }
    setBusy(false)
  }

  // Telefonning "orqaga" tugmasi ilovani emas, o'yinni yopadi.
  useEffect(() => {
    const back = (window as any).Telegram?.WebApp?.BackButton
    try { back?.onClick(close); back?.show() } catch { /* eski Telegram */ }
    return () => { try { back?.offClick(close); back?.hide() } catch { /* eski Telegram */ } }
  }, [])

  useEffect(() => {
    if (phase !== 'play') return
    const el = ref.current!, c = el.getContext('2d', { alpha: false })!, W = window.innerWidth, H = window.innerHeight, k = Math.min((navigator as { deviceMemory?: number }).deviceMemory! <= 3 ? 1 : 1.5, window.devicePixelRatio || 1)
    el.width = W * k; el.height = H * k; c.scale(k, k)
    const game = info.make(W, H), stars = Array.from({ length: 50 }, () => [rnd() * W, rnd() * H, rnd() * 1.6])
    const bg = c.createLinearGradient(0, 0, W, 0); bg.addColorStop(0, '#070910'); bg.addColorStop(1, '#1A0C18')
    const t0 = performance.now(); let go = t0 + 1800, hold = 0
    if (numEl.current) numEl.current.textContent = '0'
    if (liveEl.current) liveEl.current.textContent = ''
    wow.reset()
    let beep = 0, chain = 0, chainT = 0, prev = 0, medal = 0, beaten = false
    const goals = { dragon: [10, 25, 50], hunter: [50, 150, 300], piano: [50, 120, 250], ninja: [30, 70, 150] }[id], oldBest = bestOf(id)
    const MEDALS = [['#E09A5F', say('BRONZA', 'БРОНЗА', 'BRONZE')], ['#D8E2F0', say('KUMUSH', 'СЕРЕБРО', 'SILVER')], ['#FFD36A', say('OLTIN', 'ЗОЛОТО', 'GOLD')]]
    const party = (col: string, label: string) => { wow.text(W / 2, H * .42, label, col); for (const px of [.2, .5, .8]) wow.burst(W * px, H * .3, col, 22); if (!reduced()) wow.shake(8); buzz(true); [523, 659, 784].forEach((hz, i) => window.setTimeout(() => tone(hz), i * 90)) }
    const tint = { dragon: '#FF4B5C', hunter: '#4B7BFF', piano: '#A45BFF', ninja: '#FF9A3D' }[id]
    const glow = c.createRadialGradient(W / 2, H, 0, W / 2, H, H * .8); glow.addColorStop(0, tint + '55'); glow.addColorStop(1, tint + '00')
    const back = document.createElement('canvas'); back.width = el.width; back.height = el.height
    const bc = back.getContext('2d', { alpha: false })!; bc.scale(k, k)
    bc.fillStyle = bg; bc.fillRect(0, 0, W, H); bc.fillStyle = glow; bc.fillRect(0, 0, W, H)
    const fx: { x: number; y: number; vx: number; vy: number; a: number }[] = []
    let hud = '', raf = 0, last = performance.now(), shown = 0, finger = -1
    el.onpointerdown = e => { if (performance.now() < go) return; finger = e.pointerId; game.down?.(e.clientX, e.clientY) }
    el.onpointermove = e => { if (e.pointerId === finger) game.move?.(e.clientX, e.clientY) }
    el.onpointerup = el.onpointercancel = e => { if (e.pointerId === finger) finger = -1 }
    const loop = (now: number) => {
      // Back from another app or a phone call: freeze for 1.2 s so the player does not lose at once.
      if (now - last > 800 && now > go) hold = now + 1200
      const dt = now < hold ? 0 : Math.min(.033, Math.max(0, now - last) / 1000); last = now
      c.drawImage(back, 0, 0, W, H)
      for (const s of stars) { s[1] = (s[1] + dt * 12 * s[2]) % H; dot(c, s[0], s[1], s[2], '#ffffff77') }
      const wait = go - now
      c.save(); if (!reduced()) c.translate(...wow.offset(dt))
      const over = game.step(c, wait > 0 ? 0 : dt * (id === 'dragon' ? 1 + Math.min(game.score, 40) * .01 : 1))
      c.restore(); wow.draw(c, dt)
      chainT -= dt
      if (game.score > prev) { chain += game.score - prev; prev = game.score; chainT = id === 'dragon' ? 2.2 : 1.3 } else if (chainT <= 0) chain = 0
      if (chain >= 5) { c.textAlign = 'center'; c.fillStyle = tint; c.font = `900 ${Math.min(34, 20 + chain / 4)}px system-ui`; c.fillText(`COMBO ×${chain}`, W / 2, H * .23) }
      if (chain >= 15 && !reduced()) {
        c.strokeStyle = tint; c.globalAlpha = .45 + .35 * Math.sin(now / 90); c.lineWidth = 8; c.strokeRect(4, 4, W - 8, H - 8)
        c.lineWidth = 2; c.globalAlpha = .5
        for (let i = 0; i < 8; i++) { const lx = i % 2 ? W - 14 - i * 3 : 14 + i * 3, ly = (now * .9 + i * 137) % H; c.beginPath(); c.moveTo(lx, ly); c.lineTo(lx, ly + 46); c.stroke() }
        c.globalAlpha = 1
      }
      if (medal < 3 && game.score >= goals[medal]) { party(MEDALS[medal][0], MEDALS[medal][1]); medal++; if (medal > medalOf(id)) try { localStorage.setItem(`ge-medal-${id}`, String(medal)) } catch { /* xotira yopiq */ } }
      if (!beaten && oldBest > 0 && game.score > oldBest) { beaten = true; party('#7CFFB2', say('YANGI REKORD!', 'НОВЫЙ РЕКОРД!', 'NEW RECORD!')) }
      if (wait <= 0 && now - go < 600) { c.textAlign = 'center'; c.font = '900 72px system-ui'; c.fillStyle = tint; c.fillText(say('OLG‘A!', 'ВПЕРЁД!', 'GO!'), W / 2, H * .42) }
      // Eng yuqori olingan medal va keyingi maqsad.
      c.textAlign = 'right'; c.font = '800 14px system-ui'; c.fillStyle = medal ? MEDALS[medal - 1][0] : '#ffffff99'
      if (wait <= 0) c.fillText(medal < 3 ? `${MEDALS[medal][1]} ${game.score}/${goals[medal]}` : MEDALS[2][1], W - 16, H - 28)
      if (wait > 0) {
        c.fillStyle = '#070910aa'; c.fillRect(0, 0, W, H)
        c.textAlign = 'center'; c.fillStyle = GOLD; c.font = '900 96px system-ui'; c.fillText(String(Math.ceil(wait / 600)), W / 2, H * .42)
        c.fillStyle = '#fff'; c.font = '700 20px system-ui'; c.fillText(HINT[id](), W / 2, H * .52, W - 40)
        dot(c, W / 2 + (id === 'hunter' || id === 'ninja' ? Math.sin(now / 200) * 60 : 0), H * .62, 16 + Math.sin(now / 120) * 4, '#FFD36A99')
        raf = requestAnimationFrame(loop); return
      }
      const earned = runReward(id, (now - go) / 1000, game.score, game.bonus ?? 0), next = `+${earned} ♤`
      if (next !== hud && liveEl.current) liveEl.current.textContent = hud = next
      if (shown !== game.score) {
        shown = game.score; if (numEl.current) numEl.current.textContent = String(shown); buzz()
        if ((id === 'dragon' || id === 'hunter') && now - beep > 120) { beep = now; tone(440 + Math.min(chain, 20) * 30) }
        if (!reduced()) numEl.current?.animate?.([{ transform: 'scale(1.35)' }, { transform: 'scale(1)' }], { duration: 160, easing: 'ease-out' })
        // At most 42 sparks alive, however fast the score climbs.
        if (fx.length < 30) for (let i = 0; i < 14; i++) fx.push({ x: W / 2, y: H * .16, vx: Math.cos(i * .449) * 140, vy: Math.sin(i * .449) * 140, a: 1 })
      }
      for (const p of fx) { p.x += p.vx * dt; p.y += p.vy * dt; p.a -= dt * 1.8; c.globalAlpha = Math.max(0, p.a); dot(c, p.x, p.y, 3.5, GOLD) }
      c.globalAlpha = 1
      for (let i = fx.length - 1; i >= 0; i--) if (fx[i].a <= 0) fx.splice(i, 1)
      // Daraja maqsadiga yaqinlik chizig'i.
      dot(c, 60, H - 10, 3, GOLD); box(c, 60, H - 13, W - 120, 6, '#ffffff22', '#ffffff22'); box(c, 60, H - 13, (W - 120) * (need ? Math.min(1, (rest + earned) / need) : 1), 6, '#B8862B', GOLD)
      if (!over) { raf = requestAnimationFrame(loop); return }
      tone(110)
      setScore(game.score); setPhase('end'); setNote(t('Hisoblanmoqda…'))
      if (!reduced()) {
        el.animate?.([{ transform: 'translate(0,0)' }, { transform: 'translate(-7px,4px)' }, { transform: 'translate(6px,-3px)' }, { transform: 'translate(-3px,2px)' }, { transform: 'none' }], { duration: 420, easing: 'ease-out' })
        flashEl.current?.animate?.([{ opacity: .55 }, { opacity: 0 }], { duration: 520, easing: 'ease-out' })
      }
      const best = bestOf(id), isRecord = best > 0 && game.score > best
      if (game.score > best) try { localStorage.setItem(`ge-best-${id}`, String(game.score)) } catch { /* xotira yopiq */ }
      setRecord(isRecord); buzz(isRecord)
      const send = () => play({ game: id, score: game.score, bonus: game.bonus })
      // A busy wallet or a dropped network must not lose the reward. The server pays each round only once.
      const later = (ms: number) => () => new Promise(done => window.setTimeout(done, ms)).then(send)
      const sent = started.current.then(send).catch(later(800)).catch(later(2500))
      started.current = sent.catch(() => null)
      const mine = ++round.current
      sent.then((r: any) => { keepLeft(id, r.left); keepTotal(r.total); keepLevel(r.level); if (mine !== round.current) return; setStats(r); setTotal(r.total); setGlvl(r.level)
        if (r.up) { setWon(r.level); buzz(true) }; setNote(`+${r.reward} ♤ · #${r.rank}`) })
        .catch(() => mine === round.current && setNote(t('Mukofot saqlanmadi.')))
    }
    raf = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(raf); el.onpointerdown = el.onpointermove = el.onpointerup = el.onpointercancel = null }
  }, [phase])

  const left = leftOf(id), done = phase === 'end'
  return createPortal(<div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: '#070910', color: '#fff', touchAction: 'none', userSelect: 'none' }}>
    <canvas ref={ref} style={{ width: '100%', height: '100%', display: 'block' }} />
    <div ref={flashEl} aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity: 0, background: 'radial-gradient(circle at 50% 45%,#FFD36Acc,#FF4B5C55 45%,transparent 75%)' }} />
    <div style={{ position: 'absolute', top: 'calc(env(safe-area-inset-top, 0px) + var(--tg-safe-area-inset-top, 0px) + var(--tg-content-safe-area-inset-top, 0px) + 10px)', left: 14, right: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', pointerEvents: 'none', zIndex: 1 }}>
      <b style={{ fontSize: 32, color: GOLD }}><span ref={numEl} style={{ display: 'inline-block' }} /><small ref={liveEl} style={{ display: 'block', fontSize: 15 }} /></b>
      <button type="button" className="chip" style={{ pointerEvents: 'auto', marginLeft: 'auto', marginRight: 8, textDecoration: mute ? 'line-through' : 'none' }} onClick={toggleSound} aria-pressed={!mute}>{say('Ovoz', 'Звук', 'Sound')}</button>
      <button type="button" className="chip" style={{ pointerEvents: 'auto' }} onClick={close} aria-label={say('Yopish', 'Закрыть', 'Close')}>✕</button>
    </div>
    {phase !== 'play' && <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: 22, textAlign: 'center', pointerEvents: 'none', background: done ? '#070910e6' : 'transparent', zIndex: 2 }}>
      <div className="gm-card gm-enter">
        <h1 style={{ color: GOLD, margin: 0 }}>{info.name()}</h1>
        <b style={{ fontSize: done && won ? 26 : 18 }}>{done && won ? say(`${won}-darajaga chiqdingiz!`, `Новый уровень: ${won}!`, `Level ${won} reached!`) : `${say('Daraja', 'Уровень', 'Level')} ${level}/100`}</b>
        <div style={{ width: 'min(240px, 70vw)', height: 10, borderRadius: 5, background: '#ffffff22', overflow: 'hidden' }}><div style={{ width: `${part * 100}%`, height: '100%', background: GOLD }} /></div>
        {need > 0 && <small>{rest} / {need} ♤</small>}
        {done && record && <b style={{ fontSize: 22, color: GOLD }}>{say('Yangi rekord!', 'Новый рекорд!', 'New record!')}</b>}
        {done && <div className="gm-final" aria-live="polite"><small>{t('Natija')}</small><b>{score}</b></div>}
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>{[0, 1, 2, 3, 4].map(i => <i key={i} style={{ width: 14, height: 18, borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%', background: i < left ? GOLD : '#ffffff22' }} />)}<small>{say('urinish', 'попытки', 'tries')}: {left}/5</small></div>
        <div style={{ display: 'flex', gap: 14 }}>{[['#E09A5F', say('Bronza', 'Бронза', 'Bronze')], ['#D8E2F0', say('Kumush', 'Серебро', 'Silver')], ['#FFD36A', say('Oltin', 'Золото', 'Gold')]].map(([col, name], i) => {
          const has = i < medalOf(id)
          return <span key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, opacity: has ? 1 : .35 }}><i style={{ width: 30, height: 30, borderRadius: '50%', border: `3px solid ${col}`, background: has ? `radial-gradient(circle at 35% 30%, #fff, ${col} 60%)` : 'transparent', boxShadow: has ? `0 0 14px ${col}99` : 'none' }} /><small>{name}</small></span>
        })}</div>
        {phase === 'intro' && bestOf(id) > 0 && <small>{say('Rekordingiz', 'Ваш рекорд', 'Your best')}: {bestOf(id)}</small>}
        {phase === 'intro' && <p style={{ margin: 0 }}>{info.how()}</p>}
        <p style={{ margin: 0, color: GOLD }}>{note || say('Yaxshi va uzoq o‘ynang — ko‘proq ♤ · kuniga 5 marta', 'Играйте дольше и точнее — больше ♤ · 5 раз в день', 'Play longer and better for more ♤ · 5 a day')}</p>
        {done && (won > 0 || record) && <button type="button" className="primary-btn" style={{ pointerEvents: 'auto', opacity: ready && stats ? 1 : .4 }} disabled={!ready || !stats} onClick={() => brag(id, won, score, stats, play, won || level, record)}>{say('Maqtaning', 'Похвастаться', 'Show off')}</button>}
        <button type="button" className="primary-btn" style={{ pointerEvents: 'auto', opacity: ready ? 1 : .4 }} disabled={!ready || busy} onClick={start}>{busy ? '…' : phase === 'intro' ? t('Boshlash') : t('Yana o‘ynash')}</button>
      </div>
    </div>}
    {done && record && <GameConfetti />}
  </div>, document.body)
}
