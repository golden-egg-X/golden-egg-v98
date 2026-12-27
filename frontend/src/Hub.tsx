// V42: one tidy game centre. Panels stay mounted (hidden), so combo and comet tracking keep working.
import { useState, type ReactNode } from 'react'
import { Arcade, type BossSync } from './Arcade'
import { Mine } from './Mine'
import { MeteorCatch } from './Meteor'
import { RiftRun } from './RiftRun'
import { t, tx } from './i18n'
import { Confetti, Missions, overlay } from './Wow'

const TABS = [['jang', '◓', 'Jang'], ['shaxta', '◍', 'Shaxta'], ['omad', '◎', 'Omad'], ['sir', '▰', 'Sir'], ['missiya', '▱', 'Missiya'], ['karta', '◭', 'Karta'], ['koinot', '□', 'Koinot']] as const
export type View = typeof TABS[number][0]

const SYMBOLS = ['◉', '◮', '◈', '■', '⬢', '⬡']
const CARDS: [string, string, number][] = [['◢', 'Jo‘ja', 10], ['◣', 'Olov tulki', 100], ['◤', 'Oy boyqushi', 300], ['◥', 'Qor bo‘ri', 700], ['⊕', 'Yulduz tulpor', 1500], ['⊗', 'Burgut', 3000], ['⊛', 'Ajdarcha', 6000], ['⌬', 'Qaqnus', 12000]]

const totalTaps = () => {
  try { return Object.keys(localStorage).filter(k => k.startsWith('golden-egg-tap-count-')).reduce((n, k) => n + (Number(localStorage.getItem(k)) || 0), 0) } catch { return 0 }
}

/** Daily three-symbol code. Local puzzle: no rewards, so the answer may live on the client. */
function Cipher({ day }: { day: string }) {
  const seed = [...day].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7)
  const pool = [...SYMBOLS]
  const answer = [6, 5, 4].map((size, i) => pool.splice((seed >>> (i * 5)) % size, 1)[0])
  const key = `golden-egg-cipher-${day}`
  const [solved, setSolved] = useState(() => { try { return localStorage.getItem(key) === '1' } catch { return false } })
  const [pick, setPick] = useState<string[]>([])
  const [hint, setHint] = useState('3 ta belgini tartib bilan tanlang')
  const [party, setParty] = useState(false)
  const choose = (s: string) => {
    const next = pick.length === 3 ? [s] : [...pick, s]
    setPick(next)
    if (next.length < 3) return
    const exact = next.filter((v, i) => v === answer[i]).length
    if (exact === 3) { setSolved(true); setParty(true); try { localStorage.setItem(key, '1') } catch { /* memory only */ } }
    else setHint(`${exact} ta o‘z joyida · ${next.filter(v => answer.includes(v)).length - exact} ta boshqa joyda`)
  }
  return <section className="ge-feature-card arc-center">
    <div className="ge-feature-kicker">{t('KUNLIK SIRLI KOD')}</div>
    <div className="hub-slots">{[0, 1, 2].map(i => <span key={i} className={solved ? 'open' : ''}>{solved ? answer[i] : pick[i] ?? '?'}</span>)}</div>
    {solved ? <h2>{t('Kod ochildi! Ertaga yangisi.')}</h2> : <>
      <div className="hub-keys">{SYMBOLS.map(s => <button type="button" key={s} disabled={pick.length < 3 && pick.includes(s)} onClick={() => choose(s)}>{s}</button>)}</div>
      <p className="ge-feature-muted" role="status">{tx(hint)}</p>
    </>}
    {party && overlay(<div className="wow-league-party" role="dialog" aria-modal="true" aria-label={t('Kod ochildi')}>
      <Confetti/><span className="arc-pop">◆</span><h2>{t('Sir ochildi!')}</h2>
      <button type="button" className="primary-btn" onClick={() => setParty(false)}>{t('Davom etish')}</button>
    </div>)}
  </section>
}

function Cards() {
  const total = totalTaps()
  return <section className="ge-feature-card">
    <div className="ge-feature-kicker">{t('KOLLEKSIYA · {0}/{1}', CARDS.filter(c => total >= c[2]).length, CARDS.length)}</div>
    <div className="hub-cards">{CARDS.map(([icon, name, need]) => <div key={name} className={total >= need ? 'hub-card got' : 'hub-card'}>
      <span>{total >= need ? icon : '◇'}</span><b>{t(name)}</b><small>{total >= need ? t('Ochilgan') : `${total}/${need} tap`}</small>
    </div>)}</div>
  </section>
}

export function Hub({ day, taps, combo, xp, player, sync, children }: { day: string; taps: number; combo: number; xp: number; player: string; sync: BossSync; children: ReactNode }) {
  const [view, setView] = useState<View>('jang')
  return <div className="hub">
    <nav className="hub-tabs" aria-label={t('O‘yin markazi')}>{TABS.map(([id, icon, label]) => <button type="button" key={id} className={view === id ? 'on' : ''} aria-pressed={view === id} onClick={() => setView(id)}><span>{icon}</span>{t(label)}</button>)}</nav>
    <Arcade key={`arc-${day}`} day={day} taps={taps} view={view} sync={sync}/>
    <Mine day={day} taps={taps} active={view === 'shaxta'}/>
    <div hidden={view !== 'sir'}><Cipher key={day} day={day}/><RiftRun/></div>
    <div hidden={view !== 'missiya'}><Missions key={day} day={day} taps={taps} combo={combo}/><MeteorCatch/></div>
    {view === 'karta' && <Cards/>}
    <div hidden={view !== 'koinot'}>{children}</div>
  </div>
}
