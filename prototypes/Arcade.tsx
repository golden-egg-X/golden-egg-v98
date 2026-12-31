// V41: visual game layer (boss, comet, wheel, chest). Cosmetic only, no GOLD/XP.
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Confetti, overlay } from '../frontend/src/Overlay'
import type { View } from './Hub'
import { t, tx } from '../frontend/src/i18n'

const BOSSES = [
  { icon: '◭', name: 'Soya maxluqi', hp: 50 },
  { icon: '◮', name: 'Kristall chayon', hp: 150 },
  { icon: '⬣', name: 'Chuqurlik hukmdori', hp: 300 },
  { icon: '○', name: 'Oltin ajdar', hp: 500 },
]
const SKINS = [
  { name: 'Oltin', filter: 'none' },
  { name: 'Zumrad', filter: 'hue-rotate(90deg) saturate(2)' },
  { name: 'Muz', filter: 'hue-rotate(180deg) saturate(1.8)' },
  { name: 'Galaktika', filter: 'hue-rotate(250deg) saturate(2.5)' },
  { name: 'Lava', filter: 'hue-rotate(-35deg) saturate(3)' },
]
type Save = { comets: number; skin: number | null; chest: boolean }
export type BossSync = (taps: number) => Promise<{ taps: number; reward: number }>
type Show = { icon: string; title: string } | null

export function Arcade({ day, taps, view, sync }: { day: string; taps: number; view: View; sync: BossSync }) {
  const key = `golden-egg-arcade-${day}`
  const [save, setSave] = useState<Save>(() => {
    try { const s = JSON.parse(localStorage.getItem(key) ?? ''); if (s && typeof s.comets === 'number') return s } catch { /* first visit */ }
    return { comets: 0, skin: null, chest: false }
  })
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(save)) } catch { /* memory only */ } }, [save])

  // Today's taps are the damage, so the boss needs no extra state.
  let left = taps, index = 0
  while (index < BOSSES.length && left >= BOSSES[index].hp) left -= BOSSES[index++].hp
  const boss = BOSSES[index]

  const [show, setShow] = useState<Show>(null)
  const [comet, setComet] = useState(0)
  // Celebrations close by themselves and let taps through, so the combo is never interrupted.
  useEffect(() => {
    if (!show) return
    const t = window.setTimeout(() => setShow(null), 1800)
    return () => window.clearTimeout(t)
  }, [show])
  const last = useRef({ taps, index })
  useEffect(() => {
    const before = last.current
    last.current = { taps, index }
    if (index > before.index) setShow({ icon: '★', title: `${BOSSES[index - 1].name} yengildi!` })
    if (Math.floor(taps / 40) > Math.floor(before.taps / 40)) setComet(taps)
  }, [taps, index])
  useEffect(() => {
    if (!comet) return
    const t = window.setTimeout(() => setComet(0), 4000)
    return () => window.clearTimeout(t)
  }, [comet])

  // Send today's total every 3 s; retries are safe because the server pays each boss once.
  const net = useRef({ taps, sent: 0, busy: false, sync })
  net.current.taps = taps
  net.current.sync = sync
  useEffect(() => {
    const send = async () => {
      const n = net.current
      // Only the four reward thresholds matter: at most a few D1 writes per player per day.
      const next = [50, 200, 500, 1000].find(at => at > n.sent)
      if (n.busy || next === undefined || n.taps < next) return
      n.busy = true
      try {
        const res = await n.sync(n.taps)
        n.sent = res.taps
        if (res.reward > 0) setShow({ icon: '◢', title: `+${res.reward} GOLD!` })
      } catch { /* offline: next tick retries */ }
      n.busy = false
    }
    send()
    const timer = window.setInterval(send, 3000)
    return () => window.clearInterval(timer)
  }, [])

  // After a reload the wheel must still point at today's skin.
  const [turn, setTurn] = useState(() => save.skin === null ? 0 : 1800 - save.skin * 72)
  // Keep the reveal timer so it can be cleared when the screen closes.
  const spinTimer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(spinTimer.current), [])
  const spin = () => {
    const win = Math.floor(Math.random() * SKINS.length)
    setTurn(1800 - win * 72)
    window.clearTimeout(spinTimer.current)
    spinTimer.current = window.setTimeout(() => {
      setSave(s => ({ ...s, skin: win }))
      setShow({ icon: '◇', title: `${SKINS[win].name} tuxum sizniki!` })
    }, 2600)
  }
  useEffect(() => {
    document.documentElement.style.setProperty('--egg-skin', SKINS[save.skin ?? 0]?.filter ?? 'none')
  }, [save.skin])

  const goals = [
    { text: 'Bitta bossni yenging', now: Math.min(1, index), max: 1 },
    { text: '3 ta kometa tuting', now: Math.min(3, save.comets), max: 3 },
    { text: 'G‘ildirakni aylantiring', now: save.skin === null ? 0 : 1, max: 1 },
  ]
  const ready = goals.every(g => g.now >= g.max)

  return <>
    <section className="ge-feature-card" hidden={view !== 'jang'}>
      <div className="ge-feature-kicker">{t('BOSS JANGI · {0}/{1}', index, BOSSES.length)}</div>
      {boss ? <div className="arc-boss">
        <span key={taps} className={taps ? 'arc-monster hurt' : 'arc-monster'}>{boss.icon}</span>
        <b>{t(boss.name)}</b>
        <progress value={boss.hp - left} max={boss.hp} aria-label={t('Bossga yetkazilgan zarba')}/>
        <small>{boss.hp - left} / {boss.hp} · {t('Mukofot: {0} GOLD', [20, 50, 100, 200][index])}</small>
      </div> : <h2>{t('Barcha bosslar yengildi!')}</h2>}
    </section>
    <section className="ge-feature-card arc-center" hidden={view !== 'omad'}>
      <div className="ge-feature-kicker">{t('OMAD G‘ILDIRAGI · KUNIGA 1 MARTA')}</div>
      <div className="arc-pointer">▼</div>
      <div className="arc-wheel" style={{ transform: `rotate(${turn}deg)` }} aria-hidden="true">
        {SKINS.map((s, i) => <span key={s.name} style={{ '--a': `${i * 72}deg`, filter: s.filter } as CSSProperties}>◇</span>)}
      </div>
      <button type="button" className="primary-btn" disabled={save.skin !== null || turn > 0} onClick={spin}>
        {save.skin !== null ? t('Bugungi ko‘rinish: {0}', t(SKINS[save.skin].name)) : t('Aylantirish')}
      </button>
    </section>
    <section className="ge-feature-card arc-center" hidden={view !== 'missiya'}>
      <div className="ge-feature-kicker">{t('SIRLI SANDIQ')}</div>
      <div className={ready && !save.chest ? 'arc-chest ready' : 'arc-chest'}>{save.chest ? '⬣' : '▰'}</div>
      {goals.map(g => <p className="arc-goal" key={g.text}><span>{g.now >= g.max ? '◣' : '◤'} {t(g.text)}</span><b>{g.now}/{g.max}</b></p>)}
      <button type="button" className="primary-btn" disabled={!ready || save.chest} onClick={() => { setSave(s => ({ ...s, chest: true })); setShow({ icon: '⬣', title: 'Kun chempioni!' }) }}>
        {t(save.chest ? 'Ochildi' : 'Sandiqni ochish')}
      </button>
      <p className="ge-feature-muted">{t('Sandiq va ko‘rinishlar bezak. GOLD faqat boss uchun, server tasdiqlagach beriladi.')}</p>
    </section>
    {comet > 0 && overlay(<button type="button" key={comet} className="arc-comet" aria-label={t('Oltin kometani tutish')}
      onPointerDown={() => { setComet(0); setSave(s => ({ ...s, comets: s.comets + 1 })); setShow({ icon: '●', title: 'Kometa tutildi!' }) }}>●</button>)}
    {show && overlay(<div className="wow-league-party arc-toast" role="status">
      <Confetti/>
      <div className="arc-rays" aria-hidden="true"/>
      <span className="arc-pop">{show.icon}</span><h2>{tx(show.title)}</h2>
    </div>)}
  </>
}
