import { getLang } from './i18n'
export type Stats = { reward: number; left: number; total: number; rank: number; balance: number; earned: number }

const L = (uz: string, ru: string, en: string) => { const l = getLang() as string; return l === 'uz' ? uz : l === 'ru' ? ru : en }
/** Story uchun profil kartasi: 720×1280 JPEG (base64). */
export async function drawCard(art: string, game: string, level: number, score: number, s: Stats, record: boolean, link = '') {
  const el = document.createElement('canvas'); el.width = 720; el.height = 1280
  const c = el.getContext('2d')!, img = new Image()
  img.src = art; await img.decode().catch(() => null)
  c.fillStyle = '#12070E'; c.fillRect(0, 0, 720, 1280)
  if (img.width) { const k = Math.max(720 / img.width, 1280 / img.height); c.drawImage(img, (720 - img.width * k) / 2, (1280 - img.height * k) / 2, img.width * k, img.height * k) }
  const g = c.createLinearGradient(0, 0, 0, 1280); g.addColorStop(0, '#07091088'); g.addColorStop(.45, '#070910cc'); g.addColorStop(1, '#1A0C18f5')
  c.fillStyle = g; c.fillRect(0, 0, 720, 1280)
  const m = { color: '#FFD36A' }
  c.textAlign = 'center'; c.textBaseline = 'alphabetic'
  const text = (v: string, x: number, y: number, size: number, col = '#fff', w = 620) => { c.fillStyle = col; c.font = `800 ${size}px system-ui, sans-serif`; c.fillText(v, x, y, w) }
  const cell = (x: number, y: number, w: number, h: number) => { c.beginPath(); c.moveTo(x + 22, y); c.arcTo(x + w, y, x + w, y + h, 22); c.arcTo(x + w, y + h, x, y + h, 22); c.arcTo(x, y + h, x, y, 22); c.arcTo(x, y, x + w, y, 22); c.closePath(); c.fillStyle = '#0B0D18d9'; c.fill(); c.lineWidth = 3; c.strokeStyle = m.color; c.stroke() }
  const name = String((window as any).Telegram?.WebApp?.initDataUnsafe?.user?.first_name ?? 'Player')
  text('GOLDEN EGG', 360, 90, 50, '#FFD36A')
  // Medal: nurlar, halqa va ismning bosh harfi.
  c.save(); c.translate(360, 250); c.fillStyle = m.color; c.globalAlpha = .28
  for (let i = 0; i < 16; i++) { c.rotate(Math.PI / 8); c.beginPath(); c.moveTo(-14, 0); c.lineTo(0, -160); c.lineTo(14, 0); c.fill() }
  c.globalAlpha = 1; c.shadowColor = m.color; c.shadowBlur = 40
  c.beginPath(); c.arc(0, 0, 100, 0, 7); c.fill(); c.shadowBlur = 0
  c.beginPath(); c.arc(0, 0, 82, 0, 7); c.fillStyle = '#12070E'; c.fill(); c.restore()
  text((Array.from(name)[0] ?? 'P').toUpperCase(), 360, 282, 92, m.color)
  text(name, 360, 420, 52)
  text(`${game} · ${level}-${L('daraja', 'уровень', 'level')}`, 360, 545, 40, '#FFD36A')
  if (record) text(L('YANGI REKORD', 'НОВЫЙ РЕКОРД', 'NEW RECORD'), 360, 590, 30, '#FF6B7A')
  text(String(score), 360, 740, 160); text(`+${s.reward} ♤`, 360, 805, 50, '#FFD36A')
  const fmt = (n: number) => n.toLocaleString('en-US')
  const info = [[L('O‘yin balansi', 'Баланс игр', 'Game balance'), `${fmt(s.total)} ♤`], [L('O‘yin reytingi', 'Рейтинг игр', 'Game rank'), `#${s.rank}`], [L('Daraja', 'Уровень', 'Level'), `${level}/100`]]
  info.forEach(([k, v], i) => { const x = 45 + (i % 2) * 325, y = 850 + Math.floor(i / 2) * 135; cell(x, y, 305, 115); text(k, x + 152, y + 40, 26, '#B9C0D4', 280); text(v, x + 152, y + 92, 42, '#fff', 280) })
  text(L('Meni yenga olasizmi?', 'Сможешь лучше?', 'Can you beat me?'), 360, 1180, 48, '#FFD36A')
  if (link) text(link.replace(/^https?:\/\//, ''), 360, 1235, 28, '#fff', 650)
  return el.toDataURL('image/jpeg', .82).split(',')[1]
}
