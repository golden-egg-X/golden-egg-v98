// V39 preview: visual effects and local missions. No GOLD/XP; rewards must come from the server.
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { t } from './i18n'

export type Hit = { n: number; x: number; y: number; power: number }
const vars = (v: Record<string, string | number>) => v as CSSProperties

/** Sparks and a flying number at the exact touch point. */
export function TapBurst({ hit }: { hit: Hit }) {
  return <span key={hit.n} className={hit.power >= 20 ? 'wow-hit fever' : 'wow-hit'} style={{ left: hit.x, top: hit.y }} aria-hidden="true">
    <b>+1</b>
    {Array.from({ length: 8 }, (_, i) => <i key={i} style={vars({ '--a': `${i * 45 + (hit.n % 45)}deg` })}/>)}
  </span>
}

// Cards clip and transform their children, so full-screen layers live in the app shell.
export const overlay = (node: ReactNode) => createPortal(node, document.querySelector('.app-shell') ?? document.body)

export const Confetti = () => <div className="wow-confetti" aria-hidden="true">{Array.from({ length: 24 }, (_, i) => <i key={i} style={vars({ left: `${(i * 41) % 100}%`, '--d': `${(i % 6) * 0.08}s`, '--h': (i * 47) % 360 })}/>)}</div>

const MISSIONS = [
  { id: 'spark', icon: '▲', title: 'Birinchi uchqun', text: '25 marta tap', goal: 25, by: 'tap' },
  { id: 'rhythm', icon: '▼', title: 'Yulduz ritmi', text: '15 talik combo', goal: 15, by: 'combo' },
  { id: 'fever', icon: '◈', title: 'Alanga yuragi', text: 'Fever rejimini yoqing (20 combo)', goal: 20, by: 'combo' },
  { id: 'comet', icon: '●', title: 'Kometa ovchisi', text: '200 marta tap', goal: 200, by: 'tap' },
  { id: 'storm', icon: '✦', title: 'Oltin bo‘ron', text: '50 talik combo', goal: 50, by: 'combo' },
  { id: 'dragon', icon: '○', title: 'Ajdar uyg‘onishi', text: '1000 marta tap', goal: 1000, by: 'tap' },
] as const

export function Missions({ day, taps, combo }: { day: string; taps: number; combo: number }) {
  const key = `golden-egg-missions-${day}`
  const [save, setSave] = useState<{ best: number; seen: string[] }>(() => {
    try { const s = JSON.parse(localStorage.getItem(key) ?? ''); if (Array.isArray(s.seen)) return { best: Number(s.best) || 0, seen: s.seen } } catch { /* first visit */ }
    return { best: 0, seen: [] }
  })
  const [party, setParty] = useState(0)
  useEffect(() => { if (combo > save.best) setSave(s => ({ ...s, best: combo })) }, [combo])
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(save)) } catch { /* memory only */ } }, [save])
  useEffect(() => {
    if (!party) return
    const t = window.setTimeout(() => setParty(0), 1600)
    return () => window.clearTimeout(t)
  }, [party])
  const stars = save.seen.length
  // One clear recommendation: the first mission not yet claimed.
  const next = MISSIONS.find(m => !save.seen.includes(m.id))
  return <section className="ge-feature-card">
    <div className="ge-feature-kicker">{t('KUNLIK SARGUZASHT · PREVIEW')}</div><h2>{t('Missiyalar')} {'★'.repeat(stars)}{'☆'.repeat(MISSIONS.length - stars)}</h2>
    <div className="mission-spotlight" role="status">
      <small>{t('KEYINGI MISSIYA')}</small>
      {next ? <><b>{next.icon} {t(next.title)}</b><span>{t(next.text)}</span></> : <><b>{t('Bugungi barcha missiyalar bajarildi')}</b><span>{t('Ertaga yangi missiyalar paydo bo‘ladi.')}</span></>}
    </div>
    {MISSIONS.map(m => {
      const now = Math.min(m.goal, m.by === 'tap' ? taps : Math.max(save.best, combo))
      const got = save.seen.includes(m.id)
      return <div className={now >= m.goal && !got ? 'wow-mission ready' : 'wow-mission'} key={m.id}>
        <span>{m.icon}</span>
        <div><b>{t(m.title)}</b><small>{t(m.text)} · {now}/{m.goal}</small><progress value={now} max={m.goal} aria-label={t(m.title)}/></div>
        {got ? <em>✓</em> : <button type="button" className="chip" disabled={now < m.goal} onClick={() => { setSave(s => ({ ...s, seen: [...s.seen, m.id] })); setParty(n => n + 1) }}>{t('Nishon')}</button>}
      </div>
    })}
    <p className="ge-feature-muted">{t('Nishonlar faqat shu qurilmada saqlanadi, GOLD/XP bermaydi.')}</p>
    {party > 0 && overlay(<Confetti key={party}/>)}
  </section>
}

const LEAGUES = [
  { name: 'Bronza', icon: '■', xp: 0 },
  { name: 'Kumush', icon: '□', xp: 500 },
  { name: 'Oltin', icon: '★', xp: 1500 },
  { name: 'Kristall', icon: '⬥', xp: 4000 },
  { name: 'Afsona', icon: '⬣', xp: 10000 },
]

/** League is derived from server XP only; it grants no rewards. */
export function League({ xp, player }: { xp: number; player: string }) {
  const tier = LEAGUES.reduce((found, l, i) => (xp >= l.xp ? i : found), 0)
  const league = LEAGUES[tier], next = LEAGUES[tier + 1]
  const [party, setParty] = useState(false)
  useEffect(() => {
    const key = `golden-egg-league-${player}`
    try {
      const seen = localStorage.getItem(key)
      // The first visit only remembers the tier: no celebration for old progress.
      if (seen !== null && tier > Number(seen)) setParty(true)
      localStorage.setItem(key, String(tier))
    } catch { /* no storage: no celebration */ }
  }, [tier, player])
  return <section className="ge-feature-card">
    <div className="ge-feature-kicker">{t('LIGA')}</div>
    <h2>{league.icon} {t('{0} ligasi', t(league.name))}</h2>
    {next ? <>
      <progress className="wow-league-bar" value={xp - league.xp} max={next.xp - league.xp} aria-label={t('Keyingi ligagacha')}/>
      <p className="ge-feature-muted">{t('{0} ligasigacha {1} XP', t(next.name), (next.xp - xp).toLocaleString('en-US'))}</p>
    </> : <p className="ge-feature-muted">{t('Eng yuqori ligadasiz!')}</p>}
    {party && overlay(<div className="wow-league-party" role="dialog" aria-modal="true" aria-label={t('Yangi liga')}>
      <Confetti/>
      <span>{league.icon}</span><h2>{t('{0} ligasi!', t(league.name))}</h2>
      <button type="button" className="primary-btn" onClick={() => setParty(false)}>{t('Davom etish')}</button>
    </div>)}
  </section>
}
