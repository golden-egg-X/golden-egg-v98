import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { t, getLang } from './i18n'

export type Play = (body: { game: string; score?: number }) => Promise<unknown>
export type Id = 'dragon' | 'hunter' | 'maze' | 'race' | 'arena' | 'tower'
type C = CanvasRenderingContext2D
type G = { score: number; step: (c: C, dt: number) => boolean; down?: (x: number, y: number) => void; move?: (x: number, y: number) => void }

const GOLD = '#FFD36A', rnd = Math.random
const box = (c: C, x: number, y: number, w: number, h: number, a: string, b: string) => {
  const g = c.createLinearGradient(x, y, x + w, y); g.addColorStop(0, a); g.addColorStop(1, b)
  c.fillStyle = g; c.fillRect(x, y, w, h)
}
const dot = (c: C, x: number, y: number, r: number, col: string) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill() }
const shape = (c: C, col: string, p: number[]) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill() }

function dragon(W: number, H: number): G {
  let y = H / 2, v = 0, t = 0, next = 0, live = false
  let gates: { x: number; y: number; done?: boolean }[] = []
  const x = W * .25, gap = Math.max(170, H * .27)
  const g: G = {
    score: 0, down: () => { live = true; v = -H * .5 },
    step(c, dt) {
      t += dt
      if (live) {
        v += H * 1.5 * dt; y += v * dt; next -= dt
        if (next <= 0) { gates.push({ x: W + 40, y: H * .2 + rnd() * H * .6 }); next = 1.7 }
      }
      for (const p of gates) {
        p.x -= W * .42 * dt
        box(c, p.x - 30, 0, 60, p.y - gap / 2, '#5A1830', '#FF4B5C'); box(c, p.x - 30, p.y + gap / 2, 60, H, '#5A1830', '#FF4B5C')
        box(c, p.x - 36, p.y - gap / 2 - 12, 72, 12, '#B8862B', GOLD); box(c, p.x - 36, p.y + gap / 2, 72, 12, '#B8862B', GOLD)
        if (!p.done && p.x < x) { p.done = true; g.score++ }
      }
      gates = gates.filter(p => p.x > -50)
      const f = Math.sin(t * 12) * 16
      shape(c, '#B8862B', [x - 4, y, x - 30, y - 26 - f, x + 10, y - 6])
      shape(c, GOLD, [x - 36, y + 10, x - 12, y - 8, x + 14, y - 10, x + 30, y - 2, x + 14, y + 10, x - 10, y + 10])
      shape(c, GOLD, [x + 14, y - 8, x + 12, y - 22, x + 22, y - 8])
      shape(c, '#FFF1C4', [x - 2, y, x - 18, y - 30 - f, x + 16, y - 2]); dot(c, x + 19, y - 3, 2.5, '#0E0609')
      if (y < 14) { y = 14; v = Math.max(0, v) }
      return y > H || gates.some(p => Math.abs(p.x - x) < 46 && Math.abs(p.y - y) > gap / 2 - 10)
    },
  }
  return g
}

function hunter(W: number, H: number): G {
  let x = W / 2, t = 0, fire = 0, wave = 0, bossIn = 25, level = 0, lives = 3, safe = 0, drop = 0
  type F = { x: number; y: number; r: number; hp: number; v: number; p: number; boss?: boolean }
  let shots: { x: number; y: number; vx: number }[] = [], foes: F[] = [], bombs: { x: number; y: number }[] = []
  const y = H - 110
  const hit = () => { if (safe <= 0) { lives--; safe = 1.5 } }
  const g: G = {
    score: 0, down: a => { x = a }, move: a => { x = a },
    step(c, dt) {
      t += dt; fire -= dt; wave -= dt; bossIn -= dt; drop -= dt; safe -= dt
      const boss = foes.find(f => f.boss)
      if (fire <= 0) { fire = .18; for (const vx of level ? [-90, 0, 90] : [0]) shots.push({ x, y: y - 26, vx }) }
      // To‘da: qator, "V" yoki qiya saf
      if (!boss && bossIn > 0 && wave <= 0) {
        const n = Math.min(10, 6 + level * 2), kind = Math.floor(rnd() * 3), step = (W - 60) / (n - 1)
        for (let i = 0; i < n; i++) foes.push({ x: 30 + i * step, y: -20 - (kind === 1 ? Math.abs(i - n / 2) * 24 : kind === 2 ? i * 22 : 0), r: 13, hp: 1, v: H * (.13 + level * .02), p: i * .6 })
        wave = 1.8
      }
      if (!boss && bossIn <= 0) { foes.push({ x: W / 2, y: -70, r: 56, hp: 40 + level * 30, v: H * .12, p: 0, boss: true }); drop = 2 }
      if (boss && drop <= 0) { for (let i = -1; i <= 1; i++) bombs.push({ x: boss.x + i * 38, y: boss.y + 40 }); drop = Math.max(.6, 1.2 - level * .15) }
      for (const s of shots) {
        s.y -= H * 1.1 * dt; s.x += s.vx * dt; c.fillStyle = GOLD; c.fillRect(s.x - 2, s.y, 4, 12)
        const f = foes.find(f => f.hp > 0 && f.y > 0 && Math.hypot(f.x - s.x, f.y - s.y) < f.r + 3)
        if (f) { s.y = -99; if (!--f.hp) { g.score += f.boss ? 10 : 1; if (f.boss) { level++; bossIn = 25; bombs = [] } } }
      }
      for (const f of foes) {
        if (f.boss) { f.y = Math.min(H * .22, f.y + f.v * dt); f.p += dt; f.x = W / 2 + Math.sin(f.p) * (W / 2 - 60) }
        else { f.y += f.v * dt; f.x += Math.sin(t * 2.5 + f.p) * 40 * dt }
        if (f.hp <= 0) continue
        dot(c, f.x, f.y, f.r, '#7A1F3D'); dot(c, f.x, f.y, f.r * .62, '#FF4B5C')
        dot(c, f.x - f.r * .3, f.y, f.r * .18, GOLD); dot(c, f.x + f.r * .3, f.y, f.r * .18, GOLD)
        if (f.boss) box(c, f.x - 50, f.y - 72, 100 * f.hp / (40 + level * 30), 6, GOLD, '#FF4B5C')
        if (Math.hypot(f.x - x, f.y - y) < f.r + 16) { hit(); if (!f.boss) f.hp = 0 }
      }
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

function maze(W: number, H: number): G {
  let n = 7, left = 90, px = 0, py = 0, ax = 0, ay = 0, walls: number[] = [], path: Path2D | null = null
  const D = [[0, -1], [1, 0], [0, 1], [-1, 0]]
  const make = () => {
    px = py = 0; path = null; walls = Array(n * n).fill(15)
    const seen = new Set([0]), stack = [0]
    while (stack.length) {
      const i = stack[stack.length - 1]
      const open = D.map(([dx, dy], d) => ({ d, x: i % n + dx, y: Math.floor(i / n) + dy })).filter(o => o.x >= 0 && o.y >= 0 && o.x < n && o.y < n && !seen.has(o.y * n + o.x))
      if (!open.length) { stack.pop(); continue }
      const o = open[Math.floor(rnd() * open.length)], j = o.y * n + o.x
      walls[i] &= ~(1 << o.d); walls[j] &= ~(1 << ((o.d + 2) % 4)); seen.add(j); stack.push(j)
    }
  }
  make()
  const size = () => Math.min(W - 24, H - 220) / n
  const g: G = {
    score: 0, down: (x, y) => { ax = x; ay = y },
    move(x, y) {
      const dx = x - ax, dy = y - ay
      if (Math.max(Math.abs(dx), Math.abs(dy)) < Math.max(18, size() * .6)) return
      const d = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0)
      ax = x; ay = y
      if (!(walls[py * n + px] & (1 << d))) { px += D[d][0]; py += D[d][1] }
      if (px === n - 1 && py === n - 1) { g.score++; n += 2; make() }
    },
    step(c, dt) {
      left -= dt
      const s = size(), ox = (W - s * n) / 2, oy = (H - s * n) / 2
      c.strokeStyle = '#C8DCFF'; c.lineWidth = 3; c.lineCap = 'round'
      if (!path) {
        const p = path = new Path2D()
        walls.forEach((w, i) => {
          const x = ox + (i % n) * s, y = oy + Math.floor(i / n) * s
          const e = [[x, y, x + s, y], [x + s, y, x + s, y + s], [x, y + s, x + s, y + s], [x, y, x, y + s]]
          e.forEach(([a, b, d, f], k) => { if (w & (1 << k)) { p.moveTo(a, b); p.lineTo(d, f) } })
        })
      }
      c.stroke(path)
      dot(c, ox + s * (n - .5), oy + s * (n - .5), s * .3, GOLD); dot(c, ox + s * (px + .5), oy + s * (py + .5), s * .32, '#FF4B5C')
      c.fillStyle = GOLD; c.textAlign = 'center'; c.font = '700 20px sans-serif'; c.fillText(`${Math.max(0, Math.ceil(left))}`, W / 2, oy - 18)
      return left <= 0 || n > 25
    },
  }
  return g
}

function tower(W: number, H: number): G {
  const h = 34, stack = [{ x: W * .2, w: W * .6 }]
  let x = 0, w = W * .6, dir = 1, cam = 0, over = false
  const g: G = {
    score: 0,
    down() {
      const top = stack[stack.length - 1], a = Math.max(x, top.x), b = Math.min(x + w, top.x + top.w)
      if (b - a < 4) { over = true; return }
      const good = Math.abs(x - top.x) < 6
      w = good ? top.w : b - a
      stack.push({ x: good ? top.x : a, w }); g.score++; x = 0; dir = 1
    },
    step(c, dt) {
      x += dir * W * (.55 + Math.min(g.score, 40) * .015) * dt
      if (x < 0) { x = 0; dir = 1 } else if (x + w > W) { x = W - w; dir = -1 }
      cam += (Math.max(0, stack.length * h - H * .5) - cam) * Math.min(1, dt * 6)
      const brick = (bx: number, by: number, bw: number) => { box(c, bx, by, bw, h - 3, '#B8862B', GOLD); box(c, bx, by, bw, 4, '#FFF1C4', '#FFF1C4') }
      stack.forEach((s, i) => { const by = H - 90 - i * h + cam; if (by < H) brick(s.x, by, s.w) })
      brick(x, H - 90 - stack.length * h + cam, w)
      return over
    },
  }
  return g
}

// Egg race: tap left or right to change lane and dodge the rocks.
function race(W: number, H: number): G {
  let lane = 1, x = W / 2, next = .6, speed = H * .42, over = false
  let rocks: { l: number; y: number; done?: boolean }[] = []
  const at = (l: number) => W * (l * 2 + 1) / 6, y = H - 120
  const g: G = {
    score: 0, down: a => { lane = Math.max(0, Math.min(2, lane + (a < W / 2 ? -1 : 1))) },
    step(c, dt) {
      next -= dt; speed += H * .008 * dt; x += (at(lane) - x) * Math.min(1, dt * 16)
      if (next <= 0) { rocks.push({ l: Math.floor(rnd() * 3), y: -30 }); next = Math.max(.55, H * .4 / speed) }
      for (const r of rocks) {
        r.y += speed * dt; dot(c, at(r.l), r.y, 24, '#7A1F3D'); dot(c, at(r.l), r.y, 14, '#FF4B5C')
        if (Math.hypot(at(r.l) - x, r.y - y) < 44) over = true
        if (!r.done && r.y > y + 46) { r.done = true; g.score++ }
      }
      rocks = rocks.filter(r => r.y < H + 30)
      dot(c, x, y + 6, 22, '#B8862B'); dot(c, x, y - 8, 17, GOLD); dot(c, x - 6, y - 12, 4, '#FFF1C4')
      return over
    },
  }
  return g
}

// Arena: touch the raiders before they reach your shield.
function arena(W: number, H: number): G {
  const cx = W / 2, cy = H / 2
  let lives = 3, next = .5, t = 0
  let foes: { x: number; y: number }[] = []
  const g: G = {
    score: 0,
    down: (a, b) => { const i = foes.findIndex(f => Math.hypot(f.x - a, f.y - b) < 42); if (i >= 0) { foes.splice(i, 1); g.score++ } },
    step(c, dt) {
      t += dt; next -= dt
      if (next <= 0) { const q = rnd() * 6.283, d = Math.max(W, H) / 2; foes.push({ x: cx + Math.cos(q) * Math.min(d, W / 2 + 20), y: cy + Math.sin(q) * d }); next = Math.max(.5, 1.1 - t * .012) }
      const v = 70 + t * 1.6
      foes = foes.filter(f => {
        const dx = cx - f.x, dy = cy - f.y, d = Math.hypot(dx, dy)
        if (d < 48) { lives--; return false }
        f.x += dx / d * v * dt; f.y += dy / d * v * dt
        dot(c, f.x, f.y, 20, '#FF4B5C'); dot(c, f.x, f.y, 9, '#5A1830')
        return true
      })
      dot(c, cx, cy, 38, '#B8862B'); dot(c, cx, cy, 28, GOLD)
      for (let i = 0; i < lives; i++) dot(c, 22 + i * 22, H - 28, 7, '#FF4B5C')
      return lives <= 0
    },
  }
  return g
}

const say = (uz: string, ru: string, en: string) => { const l = getLang() as string; return l === 'uz' ? uz : l === 'ru' ? ru : en }

export const INFO: Record<Id, { make: (W: number, H: number) => G; name: () => string; how: () => string }> = {
  race: { make: race, name: () => t('Tuxum poygasi'), how: () => say('Chapga yoki o‘ngga bosing, toshlardan qoching.', 'Нажимайте слева или справа и уклоняйтесь от камней.', 'Tap left or right to dodge the rocks.') },
  arena: { make: arena, name: () => t('Klanlar arenasi'), how: () => say('Bosqinchilar qalqonga yetmasidan ularga teging. 3 ta jon.', 'Касайтесь врагов, пока они не дошли до щита. 3 жизни.', 'Touch raiders before they reach the shield. 3 lives.') },
  dragon: { make: dragon, name: () => t('Ajdar parvozi'), how: () => t('Ekranga bosing — ajdar ko‘tariladi. Darvozalardan o‘ting.') },
  hunter: { make: hunter, name: () => t('Kosmik ovchi'), how: () => t('Barmoqni suring. Kema o‘zi otadi. 3 ta joningiz bor.') },
  maze: { make: maze, name: () => t('Sehrli labirint'), how: () => t('Barmoqni surib, oltin nuqtaga boring. 90 soniya.') },
  tower: { make: tower, name: () => t('Oltin qal’a'), how: () => t('Blokni aniq tushirish uchun bosing.') },
}

export function GameScreen({ id, play, close }: { id: Id; play: Play; close: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const [phase, setPhase] = useState<'intro' | 'play' | 'end'>('intro')
  const [score, setScore] = useState(0)
  const [note, setNote] = useState('')
  const info = INFO[id]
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

  const start = () => {
    setNote(''); setScore(0)
    const begin = () => play({ game: id })
    started.current = started.current.then(begin).catch(begin).catch(() => null)
    setPhase('play')
  }

  // Telefonning "orqaga" tugmasi ilovani emas, o'yinni yopadi.
  useEffect(() => {
    const back = (window as any).Telegram?.WebApp?.BackButton
    try { back?.onClick(close); back?.show() } catch { /* eski Telegram */ }
    return () => { try { back?.offClick(close); back?.hide() } catch { /* eski Telegram */ } }
  }, [])

  useEffect(() => {
    if (phase !== 'play') return
    const el = ref.current!, c = el.getContext('2d', { alpha: false })!, W = window.innerWidth, H = window.innerHeight, k = Math.min(1.5, window.devicePixelRatio || 1)
    el.width = W * k; el.height = H * k; c.scale(k, k)
    const game = info.make(W, H), stars = Array.from({ length: 50 }, () => [rnd() * W, rnd() * H, rnd() * 1.6])
    const bg = c.createLinearGradient(0, 0, W, 0); bg.addColorStop(0, '#070910'); bg.addColorStop(1, '#1A0C18')
    let raf = 0, last = performance.now(), shown = 0, held = false
    el.onpointerdown = e => { held = true; game.down?.(e.clientX, e.clientY) }
    el.onpointermove = e => { if (held) game.move?.(e.clientX, e.clientY) }
    el.onpointerup = el.onpointercancel = () => { held = false }
    const loop = (now: number) => {
      const dt = Math.min(.033, Math.max(0, now - last) / 1000); last = now
      c.fillStyle = bg; c.fillRect(0, 0, W, H)
      for (const s of stars) { s[1] = (s[1] + dt * 12 * s[2]) % H; dot(c, s[0], s[1], s[2], '#ffffff77') }
      const over = game.step(c, dt)
      if (shown !== game.score) setScore(shown = game.score)
      if (!over) { raf = requestAnimationFrame(loop); return }
      setPhase('end'); setNote(t('Hisoblanmoqda…'))
      const send = () => play({ game: id, score: game.score })
      // A busy wallet or a dropped network must not lose the reward. The server pays each round only once.
      const later = (ms: number) => () => new Promise(done => window.setTimeout(done, ms)).then(send)
      const sent = started.current.then(send).catch(later(800)).catch(later(2500))
      started.current = sent.catch(() => null)
      const mine = ++round.current
      sent.then((r: any) => mine === round.current && setNote(r.reward
        ? `+${r.reward.toLocaleString('en-US')} ${t('tanga')} · ${t('mukofotli raund qoldi')}: ${r.left}`
        : r.left ? t('Bu safar mukofot yo‘q.') : t('Bugungi mukofotlar olindi. Ertaga qayting!')))
        .catch(() => mine === round.current && setNote(t('Mukofot saqlanmadi.')))
    }
    raf = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(raf); el.onpointerdown = el.onpointermove = el.onpointerup = el.onpointercancel = null }
  }, [phase])

  return createPortal(<div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: '#070910', color: '#fff', touchAction: 'none', userSelect: 'none' }}>
    <canvas ref={ref} style={{ width: '100%', height: '100%', display: 'block' }} />
    <div style={{ position: 'absolute', top: 'calc(env(safe-area-inset-top, 0px) + var(--tg-safe-area-inset-top, 0px) + var(--tg-content-safe-area-inset-top, 0px) + 10px)', left: 14, right: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', pointerEvents: 'none', zIndex: 1 }}>
      <b style={{ fontSize: 32, color: GOLD }}>{score}</b>
      <button type="button" className="chip" style={{ pointerEvents: 'auto' }} onClick={close} aria-label="close">✕</button>
    </div>
    {phase !== 'play' && <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: 16, padding: 28, textAlign: 'center', pointerEvents: 'none', background: phase === 'end' ? '#070910e0' : 'transparent' }}>
      <h1 style={{ color: GOLD, margin: 0 }}>{info.name()}</h1>
      <p style={{ margin: 0 }}>{phase === 'intro' ? info.how() : `${t('Natija')}: ${score}`}</p>
      <p style={{ margin: 0, color: GOLD }}>{note || t('Har raundda 5 000 tangagacha · kuniga 3 marta')}</p>
      <button type="button" className="primary-btn" style={{ pointerEvents: 'auto', opacity: ready ? 1 : .4 }} disabled={!ready} onClick={start}>{phase === 'intro' ? t('Boshlash') : t('Yana o‘ynash')}</button>
    </div>}
  </div>, document.body)
}
