// O'yinlar uchun umumiy effektlar: uchqun, halqa, uchib chiquvchi yozuv, silkinish.
type P = { x: number; y: number; vx: number; vy: number; a: number; col: string }
let ps: P[] = [], rings: { x: number; y: number; r: number; a: number; col: string }[] = [], texts: { x: number; y: number; s: string; a: number; col: string }[] = [], power = 0

export const fx = {
  reset() { ps = []; rings = []; texts = []; power = 0 },
  burst(x: number, y: number, col = '#FFD36A', n = 10) {
    for (let i = 0; i < n && ps.length < 90; i++) { const a = Math.random() * 6.283, v = 60 + Math.random() * 220; ps.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, a: 1, col }) }
    if (rings.length < 8) rings.push({ x, y, r: 8, a: 1, col })
  },
  text(x: number, y: number, s: string, col = '#FFF1C4') { if (texts.length < 6) texts.push({ x, y, s, a: 1, col }) },
  shake(n = 8) { power = Math.max(power, n) },
  offset(dt: number): [number, number] { power = Math.max(0, power - dt * 30); return [(Math.random() - .5) * power, (Math.random() - .5) * power] },
  draw(c: CanvasRenderingContext2D, dt: number) {
    for (const p of ps) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 240 * dt; p.a -= dt * 2; c.globalAlpha = Math.max(0, p.a); c.fillStyle = p.col; c.fillRect(p.x - 3, p.y - 3, 6, 6) }
    for (const r of rings) { r.r += 160 * dt; r.a -= dt * 2.6; c.globalAlpha = Math.max(0, r.a); c.strokeStyle = r.col; c.lineWidth = 3; c.beginPath(); c.arc(r.x, r.y, r.r, 0, 7); c.stroke() }
    c.textAlign = 'center'; c.font = '900 26px system-ui'
    for (const q of texts) { q.y -= 60 * dt; q.a -= dt * 1.1; c.globalAlpha = Math.max(0, q.a); c.fillStyle = q.col; c.fillText(q.s, q.x, q.y) }
    c.globalAlpha = 1
    ps = ps.filter(p => p.a > 0); rings = rings.filter(r => r.a > 0); texts = texts.filter(q => q.a > 0)
  },
}
