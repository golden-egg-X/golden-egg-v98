// Dragon relic eggs: dark armour plates split by inner fire. Painted once per league;
// afterwards only the glow layer's opacity moves.
import { memo, useEffect, useRef, type CSSProperties } from 'react'
type V = [number, number, number]
const W = 360, H = 450
const hash = (a: number, b: number) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n) }
const clamp = (v: number) => v < 0 ? 0 : v > 1 ? 1 : v
/** 1 inside a signed distance (negative), with a soft edge. */
const fill = (d: number) => clamp(.5 - d / .012)
function noise(x: number, y: number) {
  const i = Math.floor(x), j = Math.floor(y)
  let a = x - i, b = y - j
  a *= a * (3 - 2 * a); b *= b * (3 - 2 * b)
  const p = hash(i, j), q = hash(i + 1, j), r = hash(i, j + 1), s = hash(i + 1, j + 1)
  return p + (q - p) * a + (r - p) * b + (p - q - r + s) * a * b
}
const GLOW: V[] = [[230, 40, 58], [47, 107, 255], [255, 60, 80], [110, 160, 255], [200, 20, 40], [255, 70, 100]]
const BODY: V[] = [[16, 14, 20], [12, 16, 30], [22, 8, 12], [10, 12, 24], [26, 6, 10], [9, 9, 13]]
const TRIM: V[] = [[70, 66, 78], [120, 150, 230], [220, 50, 70], [90, 120, 220], [200, 60, 70], [255, 90, 110]]
// Straight segments between random points: sharp, stone-like fractures.
const zig = (v: number, k: number) => { const i = Math.floor(v); return hash(i, k) + (hash(i + 1, k) - hash(i, k)) * (v - i) }
const cache: Record<number, Promise<[ImageData, ImageData]>> = {}
// Computed in short slices, so taps and animations keep running while a new egg is painted.
// A slice never runs longer than about 6 ms, on a fast or a slow phone.
let sliceStart = 0
const breathe = async () => {
  if (performance.now() - sliceStart < 6) return
  await new Promise<void>(done => setTimeout(done))
  sliceStart = performance.now()
}
// One egg at a time: the league screen asks for six at once, which together would freeze scrolling.
let queue: Promise<unknown> = Promise.resolve()
const paint = (tier: number) => {
  if (!cache[tier]) {
    cache[tier] = queue.then(() => build(tier))
    queue = cache[tier].catch(() => { delete cache[tier] })
  }
  return cache[tier]
}
async function build(tier: number): Promise<[ImageData, ImageData]> {
  const N = W * H, hot = GLOW[tier], body = BODY[tier], trim = TRIM[tier], power = .45 + tier * .11
  const hi = new Float32Array(N), em = new Float32Array(N), edge = new Float32Array(N), alpha = new Float32Array(N), grain = new Float32Array(N)
  const RH = .17, CW = .34
  for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
    if (!px) await breathe()
    const x = (px / 1.8 - 100) / 86, y = py / 1.8 - 154, ny = y / (y < 0 ? 148 : 90), rr = x * x + ny * ny
    if (rr >= 1) continue
    const i = py * W + px, s = Math.atan2(x, Math.sqrt(1 - rr)), t = y / 112
    alpha[i] = clamp((1 - rr) * 90)
    const n = noise(s * 22, t * 22) * .6 + noise(s * 60, t * 60) * .4
    grain[i] = .6 + n * .8
    // Overlapping armour plates: the row above lies over the row below.
    let h = -3, e = 0, rim = 0, gap = true
    for (let j = Math.floor(t / RH) - 1; j <= Math.floor(t / RH) && gap; j++) {
      const off = (j & 1) * .5, cx = (Math.round(s / CW - off) + off) * CW
      const dx = (s - cx) / (CW * .76), dy = (t - j * RH) / (RH * 2)
      const w = 1 - Math.pow(Math.max(0, dy), 1.7)
      if (dy < 0 || dy >= 1 || Math.abs(dx) >= w) continue
      gap = false
      const u = dx / w
      h = dy * 7 + Math.sqrt(1 - u * u) * 3 + Math.max(0, 1 - Math.abs(dx) * 7) * 2 * dy + n * 1.6
      rim = clamp(1 - (w - Math.abs(dx)) / .085)
    }
    // One great fissure with branches; higher leagues split wider.
    const jag = (zig(t * 5, 3) - .5) * .42 + (zig(t * 17, 8) - .5) * .13 + (zig(t * 47, 2) - .5) * .045
    let d = Math.abs(s - .12 - jag + t * .22)
    d = Math.min(d, Math.abs(t + .12 - s * .55 - (zig(s * 7, 5) - .5) * .28 - (zig(s * 23, 6) - .5) * .09) + (s > .1 ? .09 : 0) + Math.max(0, -s - .8))
    if (tier > 2) d = Math.min(d, Math.abs(t - .42 + s * .4 - (zig(s * 8, 1) - .5) * .25 - (zig(s * 27, 4) - .5) * .08) + (s < 0 ? .12 : .01))
    const wide = (.012 + tier * .004) * clamp(1.25 - Math.abs(t + .05)) * (.35 + 1.3 * noise(s * 8, t * 8))
    const core = clamp(1 - d / (wide * 2)), spill = Math.exp(-d * 9)
    if (core > 0) { h = -6 * core + h * (1 - core); rim *= 1 - core }
    e = core * 1.25 + spill * power * (gap ? .9 : rim * .55 + .06) + (gap ? .12 * power : 0)
    hi[i] = h; em[i] = e; edge[i] = rim
  }
  const base = new ImageData(W, H), glow = new ImageData(W, H)
  for (let i = 0; i < N; i++) {
    if (i % W === 0) await breathe()
    if (!alpha[i]) continue
    const px = i % W, py = (i / W) | 0, x = (px / 1.8 - 100) / 86, y = py / 1.8 - 154, ny = y / (y < 0 ? 148 : 90)
    const nz = Math.sqrt(Math.max(0, 1 - x * x - ny * ny))
    let bx = x - (hi[i + 1] - hi[i - 1]) * .3, by = ny - (hi[i + W] - hi[i - W]) * .3, bz = nz + .08
    const len = Math.hypot(bx, by, bz); bx /= len; by /= len; bz /= len
    // A single hard key light from the upper left, deep shadow opposite.
    const lit = Math.max(0, -.62 * bx - .66 * by + .42 * bz), half = Math.max(0, -.36 * bx - .4 * by + .84 * bz)
    const trimmed = tier >= 2 ? edge[i] : edge[i] * .45
    const spec = Math.pow(half, 22) * (70 + trimmed * 190) * grain[i]
    const shade = (1 - clamp(((hi[i - 5 * W - 3] || 0) - hi[i]) / 7) * .75) * (1 - clamp((x * .5 + ny * .65) * .75) * .6)
    const back = Math.pow(1 - nz, 2.2) * clamp(bx * .8 + by * .5 + .2), e = em[i], o = i * 4
    for (let k = 0; k < 3; k++) {
      const stone = body[k] * grain[i] * (.12 + lit * 1.7)
      const v = (stone + (trim[k] * (.1 + lit * 1.5) - stone) * trimmed + spec * trim[k] / 230) * shade
        + back * hot[k] * 1.1 + e * hot[k] + Math.max(0, e - .7) * (k === 0 ? 60 : k === 1 ? 190 : 130)
      base.data[o + k] = v < 180 ? v : 180 + 75 * (1 - Math.exp(-(v - 180) / 100))
      glow.data[o + k] = Math.min(255, hot[k] + Math.max(0, e - .8) * 160)
    }
    base.data[o + 3] = alpha[i] * 255; glow.data[o + 3] = clamp(e) * alpha[i] * 190
  }
  return [base, glow]
}
function EggArtView({ tier }: { tier: number }) {
  const a = useRef<HTMLCanvasElement>(null), b = useRef<HTMLCanvasElement>(null)
  const n = GLOW[tier] ? tier : 0
  useEffect(() => {
    let live = true
    void paint(n).then(([base, glow]) => {
      if (!live) return
      a.current?.getContext('2d')?.putImageData(base, 0, 0); b.current?.getContext('2d')?.putImageData(glow, 0, 0)
    })
    return () => { live = false }
  }, [n])
  return <span className="ea" style={{ '--g': `rgb(${GLOW[n]})` } as CSSProperties} aria-hidden="true">
    <i className="ea-aura" />
    <span className="ea-body"><canvas ref={a} width={W} height={H} /><canvas ref={b} className="ea-hot" width={W} height={H} /></span>
  </span>
}
// Re-drawn only when the league changes, not on every wallet sync while tapping.
export const EggArt = memo(EggArtView)
