// V44: upgrade cards with passive income and a 15 s catch game. Currency is local "star dust", not GOLD.
import { useEffect, useState, type CSSProperties } from 'react'
import { Confetti, overlay } from '../frontend/src/Overlay'
import { t } from '../frontend/src/i18n'

const UPGRADES = [
  { id: 'pick', icon: '◍', name: 'Sehrli cho‘kich', cost: 50, rate: 40 },
  { id: 'cart', icon: '⬥', name: 'Kristall arava', cost: 250, rate: 150 },
  { id: 'gnome', icon: '◈', name: 'Donishmand gnom', cost: 900, rate: 450 },
  { id: 'lab', icon: '◉', name: 'Sehr laboratoriyasi', cost: 3000, rate: 1200 },
  { id: 'ship', icon: '▣', name: 'Yulduz kemasi', cost: 10000, rate: 3500 },
]
const MAX_AWAY = 3 * 3600_000
type Wallet = { dust: number; at: number; counted: number; levels: Record<string, number>; day: string; games: number }
type Drop = { id: number; x: number; y: number; icon: string; born: number }

const rate = (levels: Wallet['levels']) => UPGRADES.reduce((n, u) => n + u.rate * (levels[u.id] ?? 0), 0)
const price = (cost: number, level: number) => Math.round(cost * 1.7 ** level)
/** Adds passive income since the last visit, at most 3 hours' worth. */
const accrue = (w: Wallet, now: number): Wallet => ({ ...w, at: now, dust: w.dust + rate(w.levels) * Math.min(MAX_AWAY, Math.max(0, now - w.at)) / 3600_000 })

function load(): Wallet {
  const empty: Wallet = { dust: 0, at: Date.now(), counted: 0, levels: {}, day: '', games: 0 }
  try { const w = JSON.parse(localStorage.getItem('golden-egg-mine') ?? ''); if (w && Number.isFinite(w.dust) && w.levels) return { ...empty, ...w } } catch { /* first visit */ }
  return empty
}

export function Mine({ day, taps, active }: { day: string; taps: number; active: boolean }) {
  const [wallet, setWallet] = useState(() => accrue(load(), Date.now()))
  const [away] = useState(() => Math.floor(wallet.dust - load().dust))
  const [end, setEnd] = useState(0)
  const [now, setNow] = useState(Date.now())
  const [drops, setDrops] = useState<Drop[]>([])
  const [score, setScore] = useState(0)
  const [result, setResult] = useState<number | null>(null)
  // Save at most once every 2 s, and only while the screen is open: no background writes on a phone.
  useEffect(() => {
    if (!active) return
    const id = window.setTimeout(() => { try { localStorage.setItem('golden-egg-mine', JSON.stringify(wallet)) } catch { /* memory only */ } }, 2000)
    return () => window.clearTimeout(id)
  }, [wallet, active])
  // Passive income ticks only while the screen is visible and the app is in front.
  useEffect(() => {
    if (!active) return
    const t = window.setInterval(() => { if (!document.hidden) setWallet(w => accrue(w, Date.now())) }, 3000)
    return () => window.clearInterval(t)
  }, [active])
  // Each new tap today is worth one dust. A new day restarts the counter.
  useEffect(() => {
    setWallet(w => {
      const before = w.day === day ? w.counted : 0
      return { ...w, day, games: w.day === day ? w.games : 0, counted: Math.max(before, taps), dust: w.dust + Math.max(0, taps - before) }
    })
  }, [taps, day])

  useEffect(() => {
    if (!end) return
    const t = window.setInterval(() => {
      const time = Date.now()
      setNow(time)
      if (time >= end) return
      const roll = Math.random()
      setDrops(d => [...d.filter(x => time - x.born < 2200), { id: time, born: time, x: Math.random() * 84, y: Math.random() * 75, icon: roll < .15 ? '◐' : roll < .25 ? '■' : '◑' }])
    }, 350)
    return () => window.clearInterval(t)
  }, [end])
  useEffect(() => {
    if (!end || now < end) return
    setEnd(0); setDrops([]); setResult(score)
    setWallet(w => ({ ...w, dust: w.dust + score }))
  }, [now, end, score])

  const start = () => {
    setScore(0); setResult(null); setNow(Date.now()); setEnd(Date.now() + 15000)
    setWallet(w => ({ ...w, games: w.games + 1 }))
  }
  const catchDrop = (d: Drop) => {
    setDrops(all => all.filter(x => x.id !== d.id))
    setScore(s => Math.max(0, s + (d.icon === '◐' ? -30 : d.icon === '■' ? 25 : 5)))
  }
  const dust = Math.floor(wallet.dust)

  return <div hidden={!active}>
    <section className="ge-feature-card arc-center">
      <div className="ge-feature-kicker">{t('SEHRLI SHAXTA')}</div>
      <h2 className="mine-total">{dust.toLocaleString('en-US')}</h2>
      <small>{t('Yulduz changi · soatiga +{0}', rate(wallet.levels).toLocaleString('en-US'))}</small>
      {away > 0 && <p className="mine-away">{t('Siz yo‘qligingizda +{0} yig‘ildi', away.toLocaleString('en-US'))}</p>}
      {UPGRADES.map(u => {
        const level = wallet.levels[u.id] ?? 0, cost = price(u.cost, level)
        return <div className="mine-row" key={u.id}>
          <span key={level} className={level ? 'mine-icon up' : 'mine-icon'}>{u.icon}</span>
          <div><b>{t(u.name)}</b><small>{t('Daraja {0} · +{1}/soat', level, u.rate)}</small></div>
          <button type="button" className="chip" disabled={dust < cost} onClick={() => setWallet(w => w.dust < cost ? w : { ...w, dust: w.dust - cost, levels: { ...w.levels, [u.id]: level + 1 } })}>{cost.toLocaleString('en-US')}</button>
        </div>
      })}
      <p className="ge-feature-muted">{t('1 tap = 1 ✦. Bu GOLD emas, faqat shu qurilmadagi o‘yin.')}</p>
    </section>
    <section className="ge-feature-card arc-center">
      <div className="ge-feature-kicker">{t('OLTIN YOMG‘IR · KUNIGA 3 MARTA')}</div>
      {end ? <>
        <b role="timer">{Math.max(0, Math.ceil((end - now) / 1000))} s · {score}</b>
        <div className="rain">{drops.map(d => <button type="button" key={d.id} aria-label={d.icon} style={{ left: `${d.x}%`, '--y': `${d.y}%` } as CSSProperties} onPointerDown={() => catchDrop(d)}>{d.icon}</button>)}</div>
      </> : <button type="button" className="primary-btn" disabled={wallet.games >= 3} onClick={start}>{wallet.games >= 3 ? t('Ertaga yana keling') : t('Boshlash ({0} ta qoldi)', 3 - wallet.games)}</button>}
      <small>+5 · +25 · −30</small>
    </section>
    {active && result !== null && overlay(<div className="wow-league-party" role="dialog" aria-modal="true" aria-label={t('Natija')}>
      <Confetti/><div className="arc-rays" aria-hidden="true"/><span className="arc-pop">◒</span><h2>+{result} </h2>
      <button type="button" className="primary-btn" onClick={() => setResult(null)}>{t('Davom etish')}</button>
    </div>)}
  </div>
}
