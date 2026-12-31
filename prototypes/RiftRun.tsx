import { onTouch } from './touch'
// V38.2 preview: Rift Run memory drill. Local only: no GOLD/XP, no server calls. The score is not a reward.
import { useEffect, useState } from 'react'
import { t } from '../frontend/src/i18n'

type Phase = 'idle' | 'show' | 'input' | 'over'

const PADS = ['◆', '◈', '▲', '◉'] as const
const BEAT_MS = 650
const LIGHT_MS = 380
const MAX_LENGTH = 8
const BEST_KEY = 'golden-egg-rift-best'

const pick = () => Math.floor(Math.random() * PADS.length)

export function RiftRun() {
  const [phase, setPhase] = useState<Phase>('idle')
  const [seq, setSeq] = useState<number[]>([])
  const [input, setInput] = useState<number[]>([])
  const [lit, setLit] = useState<number | null>(null)
  const [best, setBest] = useState(() => { try { return Number(localStorage.getItem(BEST_KEY)) || 0 } catch { return 0 } })
  // Rounds fully cleared in the current run (set only when a round is completed).
  const [score, setScore] = useState(0)

  // Show the sequence: each pad lights up in turn, then the player's turn starts.
  useEffect(() => {
    if (phase !== 'show') return
    const timers: number[] = []
    seq.forEach((pad, i) => {
      timers.push(window.setTimeout(() => setLit(pad), i * BEAT_MS))
      timers.push(window.setTimeout(() => setLit(null), i * BEAT_MS + LIGHT_MS))
    })
    timers.push(window.setTimeout(() => { setLit(null); setInput([]); setPhase('input') }, seq.length * BEAT_MS))
    return () => timers.forEach(id => window.clearTimeout(id))
  }, [phase, seq])

  // Save the best run once it ends.
  useEffect(() => {
    if (phase !== 'over') return
    const next = Math.max(best, score)
    setBest(next)
    try { localStorage.setItem(BEST_KEY, String(next)) } catch { /* memory only */ }
  }, [phase])

  const start = () => { setSeq([pick()]); setInput([]); setScore(0); setPhase('show') }

  const press = (pad: number) => {
    if (phase !== 'input') return
    if (pad !== seq[input.length]) { setPhase('over'); return }
    const done = [...input, pad]
    if (done.length < seq.length) { setInput(done); return }
    // Round cleared.
    setScore(seq.length)
    if (seq.length >= MAX_LENGTH) { setInput([]); setPhase('over'); return }
    // Add one more step for the next round.
    setInput([])
    setSeq([...seq, pick()])
    setPhase('show')
  }

  const message = phase === 'idle' ? t('Portal kodini eslab qoling va ketma-ket bosing.')
    : phase === 'show' ? t('Kodni eslab qoling…')
    : phase === 'input' ? t('Endi siz navbatdasiz — {0}/{1}', input.length, seq.length)
    : t('Mashq tugadi · {0} raund', score)

  return <section className="ge-feature-card rift-card">
    <div className="ge-feature-kicker">{t('RIFT RUN · PREVIEW')}</div>
    <h2>{t('Portal kodi')}</h2>
    <p className="ge-feature-muted">{t('Bu mashq: GOLD/XP bermaydi va serverga yuborilmaydi.')}</p>
    <div className="rift-bar"><span>{t('Raund')}: {score}</span><span>{t('Eng yaxshi')}: {best}</span></div>
    <div className="rift-pads" role="group" aria-label={t('Portal tugmalari')}>
      {PADS.map((icon, i) => <button type="button" key={i}
        className={`rift-pad rift-pad-${i}${lit === i ? ' is-lit' : ''}`}
        disabled={phase !== 'input'} aria-label={t('Tugma {0}', i + 1)}
        {...onTouch(() => press(i))}><span aria-hidden="true">{icon}</span></button>)}
    </div>
    <div className="rift-status" role="status">{message}</div>
    {(phase === 'idle' || phase === 'over') && <button type="button" className="chip active" onClick={start}>{t(phase === 'over' ? 'Qayta boshlash' : 'Boshlash')}</button>}
  </section>
}
