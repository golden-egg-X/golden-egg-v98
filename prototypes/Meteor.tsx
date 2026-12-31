import { onTouch } from './touch'
// V38.1 preview: Meteor Catch practice round. Local only: no GOLD/XP, no server calls, the score is not a reward.
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { t } from '../frontend/src/i18n'

type Target = { id: number; x: number; y: number; life: number }
type Phase = 'idle' | 'playing' | 'done'

const ROUND_MS = 20000
const TICK_MS = 250
const BEST_KEY = 'golden-egg-meteor-best'
const LIFE = { normal: 1200, slow: 2200 }

export function MeteorCatch() {
  const [phase, setPhase] = useState<Phase>('idle')
  const [slow, setSlow] = useState(false)
  const [left, setLeft] = useState(ROUND_MS)
  const [score, setScore] = useState(0)
  const [targets, setTargets] = useState<Target[]>([])
  const [best, setBest] = useState(() => { try { return Number(localStorage.getItem(BEST_KEY)) || 0 } catch { return 0 } })
  const nextId = useRef(0)
  const life = slow ? LIFE.slow : LIFE.normal

  // One timer drives the round. It pauses while the app is in the background.
  useEffect(() => {
    if (phase !== 'playing') return
    let ticks = 0
    const id = window.setInterval(() => {
      if (document.hidden) return
      ticks++
      setLeft(l => Math.max(0, l - TICK_MS))
      // Targets expire on their own; a missed one simply fades out.
      // One state update per tick: age the targets, drop expired ones, and add a new one every second.
      const spawn: Target | null = ticks % 2 === 0
        ? { id: nextId.current++, x: 10 + Math.random() * 74, y: 12 + Math.random() * 70, life }
        : null
      setTargets(list => {
        const aged = list.reduce<Target[]>((out, tg) => { const l = tg.life - TICK_MS; if (l > 0) out.push({ ...tg, life: l }); return out }, [])
        if (spawn) aged.push(spawn)
        return aged.length > 3 ? aged.slice(-3) : aged
      })
    }, TICK_MS)
    return () => window.clearInterval(id)
  }, [phase, life])

  // Round end: save the local best once, then stop.
  useEffect(() => {
    if (phase !== 'playing' || left > 0) return
    setPhase('done')
    setTargets([])
    const next = Math.max(best, score)
    setBest(next)
    try { localStorage.setItem(BEST_KEY, String(next)) } catch { /* memory only */ }
  }, [phase, left])

  const start = () => { setScore(0); setLeft(ROUND_MS); setTargets([]); setPhase('playing') }
  const catchIt = (id: number) => { setTargets(list => list.filter(tg => tg.id !== id)); setScore(s => s + 1) }

  return <section className="ge-feature-card meteor-card">
    <div className="ge-feature-kicker">{t('METEOR CATCH · PREVIEW')}</div>
    <h2>{t('Meteorni tuting')}</h2>
    <p className="ge-feature-muted">{t('20 soniya. Meteor halqasi kichrayib bo‘lguncha teging. Bu mashq: GOLD/XP bermaydi.')}</p>
    <div className="meteor-bar" aria-live="off">
      <span>{Math.ceil(left / 1000)} {t('s')}</span>
      <span>{score}</span>
      <span>{t('Eng yaxshi')}: {best}</span>
    </div>
    <div className="meteor-field">
      {phase === 'playing' && targets.map(tg => <button type="button" key={tg.id} className="meteor-hit"
        style={{ left: `${tg.x}%`, top: `${tg.y}%`, '--ttl': `${tg.life}ms` } as CSSProperties}
        aria-label={t('Meteorni tutish')} {...onTouch(() => catchIt(tg.id))}><span aria-hidden="true">●</span></button>)}
      {phase === 'playing' && score > 0 && <b key={score} className="meteor-plus" aria-hidden="true">+1</b>}
      {phase !== 'playing' && <div className="meteor-center">
        {phase === 'done' && <b>{t('Mashq tugadi')} · {score}</b>}
        {phase === 'idle' && <div className="chips" role="group" aria-label={t('Qiyinchilik')}>
          <button type="button" className={slow ? 'chip' : 'chip active'} aria-pressed={!slow} onClick={() => setSlow(false)}>{t('Oddiy')}</button>
          <button type="button" className={slow ? 'chip active' : 'chip'} aria-pressed={slow} onClick={() => setSlow(true)}>{t('Sekin')}</button>
        </div>}
        <button type="button" className="chip active" onClick={start}>{t(phase === 'done' ? 'Qayta o‘ynash' : 'Boshlash')}</button>
      </div>}
    </div>
  </section>
}
