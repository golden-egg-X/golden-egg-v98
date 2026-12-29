// V38.1 preview: egg-opening reveal. The numbers shown are the server's answer; the animation adds no GOLD/XP.
import { useEffect, useState } from 'react'
import { t } from './i18n'
import { Confetti, overlay } from './Overlay'

export type Reward = { gold: number; xp: number }

const STAGES = ['Tuxum yoriqlari…', 'Energiya tortilmoqda…', 'Yorug‘lik ichkaridan chiqmoqda…', 'Natija tayyor']
// When each beat starts, in ms. Beat 0 is shown immediately.
const BEAT_MS = [500, 1000, 1500]

/**
 * Four staged beats: crack → pull → light → reveal (~1.5 s).
 * The card appears only once the server has answered (reward !== null).
 * Skip jumps to the end; reduced motion or Motion Off start there.
 */
export function GoldenReveal({ reward, reduced, onClose }: { reward: Reward | null; reduced: boolean; onClose: () => void }) {
  const [step, setStep] = useState(reduced ? 3 : 0)
  const [skipped, setSkipped] = useState(reduced)

  useEffect(() => {
    if (skipped) return
    const timers = BEAT_MS.map((ms, i) => window.setTimeout(() => setStep(s => Math.max(s, i + 1)), ms))
    return () => timers.forEach(id => window.clearTimeout(id))
  }, [skipped])

  // Only a server-confirmed reward may reach the card.
  const card = reward && (skipped || step >= 3) ? reward : null

  return overlay(<div className={`gr-overlay stage-${step}`} role="dialog" aria-modal="true" aria-label={t('Tuxum ochilishi')}>
    {card ? <>
      {!reduced && <Confetti/>}
      <div className="gr-card">
        <span className="gr-kicker">{t('SERVER TASDIQLADI')}</span>
        <b>+{card.gold.toLocaleString('en-US')} GOLD</b>
        <small>+{card.xp.toLocaleString('en-US')} XP</small>
      </div>
      <p className="ge-feature-muted">{t('GOLD va XP — virtual o‘yin birliklari.')}</p>
      <button type="button" className="primary-btn" onClick={onClose}>{t('Davom etish')}</button>
    </> : <>
      <div className="gr-egg" aria-hidden="true">
        <span className="gr-light"/><span className="gr-crack"/><span className="gr-egg-emoji">◇</span>
      </div>
      <p className="gr-stage" role="status">{t(skipped || step >= 3 ? 'Server tasdiqlamoqda…' : STAGES[step])}</p>
      {!skipped && <button type="button" className="chip" onClick={() => setSkipped(true)}>{t('O‘tkazib yuborish')}</button>}
    </>}
  </div>)
}
