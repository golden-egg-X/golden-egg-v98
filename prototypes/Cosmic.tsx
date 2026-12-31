import { onTouch } from './touch'
// V38 preview experiences: local only, no API, no GOLD/XP.
import { useEffect, useState, type ReactNode } from 'react'
import { t } from '../frontend/src/i18n'

const MARKS = ['✦', '◓', '◆', '◍']
const Note = ({ children }: { children: ReactNode }) => <p className="ge-feature-muted" aria-live="polite">{children}</p>

export function MeteorCatch() {
  const [cell, setCell] = useState(4)
  const [score, setScore] = useState(0)
  const done = score >= 10
  return <>
    <div className="cosmic-grid">{Array.from({ length: 9 }, (_, i) => <button type="button" key={i} className={i === cell && !done ? 'chip active' : 'chip'} aria-label={t(i === cell && !done ? 'Meteor' : 'Bo‘sh katak')} {...onTouch(() => { if (i !== cell || done) return; setScore(score + 1); setCell((cell + 1 + Math.floor(Math.random() * 8)) % 9) })}>{i === cell && !done ? '●' : '·'}</button>)}</div>
    <Note>{done ? t('Barcha meteorlar tutildi!') : `${score}/10`}</Note>
    {done && <button type="button" className="chip" onClick={() => setScore(0)}>{t('Yana o‘ynash')}</button>}
  </>
}

function RiftRun() {
  const [seq, setSeq] = useState<number[]>([])
  const [shown, setShown] = useState(0) // below seq.length while the sequence is playing
  const [typed, setTyped] = useState(0)
  const [left, setLeft] = useState(0)
  const running = left > 0
  const playing = running && shown <= seq.length - 1
  const next = () => Math.floor(Math.random() * 4)
  useEffect(() => {
    if (!running) return
    const t = window.setTimeout(() => setLeft(left - 1), 1000)
    return () => window.clearTimeout(t)
  }, [left])
  useEffect(() => {
    if (!playing) return
    const t = window.setTimeout(() => setShown(n => n + 1), 600)
    return () => window.clearTimeout(t)
  }, [playing, shown])
  const start = () => { setSeq([next()]); setShown(0); setTyped(0); setLeft(30) }
  const press = (m: number) => {
    if (m !== seq[typed]) { setLeft(0); return }
    if (typed + 1 < seq.length) { setTyped(typed + 1); return }
    setSeq([...seq, next()]); setShown(0); setTyped(0)
  }
  return <>
    <div className="cosmic-stage" key={shown}>{playing ? MARKS[seq[shown]] : running ? t('Takrorlang') : '◆'}</div>
    <div className="cosmic-grid four">{MARKS.map((m, i) => <button type="button" key={m} className="chip" disabled={!running || playing} {...onTouch(() => press(i))}>{m}</button>)}</div>
    <Note>{running ? t('{0} s · {1}-bosqich', left, seq.length) : seq.length ? t('Mashq yakunlandi: {0} bosqich.', seq.length - 1) : t('Belgilar ketma-ketligini eslab qoling.')}</Note>
    {!running && <button type="button" className="chip" onClick={start}>{t('Boshlash')}</button>}
  </>
}

const LORE = ['Birinchi yulduz tuxum tushgan tunda yondi.', 'Qobiqdagi yoriqlar xaritaga o‘xshardi.', 'Xarita beshta olamga yo‘l ko‘rsatdi.', 'Oltin qal’a eshigi hali yopiq.', 'Kalit — sabr bilan yig‘ilgan nur.']
function Story() {
  const [open, setOpen] = useState<number[]>([])
  const [now, setNow] = useState(-1)
  const all = open.length === LORE.length
  return <>
    <div className="cosmic-grid five">{LORE.map((_, i) => <button type="button" key={i} className={open.includes(i) ? 'chip active' : 'chip'} aria-label={t('{0}-yulduz', i + 1)} onClick={() => { setNow(i); if (!open.includes(i)) setOpen([...open, i]) }}>{open.includes(i) ? '★' : '☆'}</button>)}</div>
    <Note>{t(LORE[now] ?? 'Yulduzni bosing.')} ({open.length}/{LORE.length})</Note>
    {all && <div className="cosmic-discovery"><b>{t('Katta kashfiyot:')}</b> {t('hikoya to‘liq ochildi!')}</div>}
  </>
}

function Reveal() {
  const stages = ['◇', '⌁', '◎', '▲', '▰']
  const [stage, setStage] = useState(0)
  const moving = stage > 0 && stage < 4
  useEffect(() => {
    if (!moving) return
    const t = window.setTimeout(() => setStage(stage + 1), 450)
    return () => window.clearTimeout(t)
  }, [stage])
  return <>
    <div className="cosmic-stage" key={stage}>{stages[stage]}</div>
    <Note>{t(stage === 4 ? 'Demo natija kartasi: haqiqiy mukofot emas.' : 'Tuxum ochilish kinematikasi.')}</Note>
    <button type="button" className="chip" onClick={() => setStage(moving ? 4 : 1)}>{t(moving ? 'O‘tkazib yuborish' : 'Ko‘rish')}</button>
  </>
}

const TABS: [string, () => ReactNode][] = [
  ['Meteor', () => <MeteorCatch/>],
  ['Rift Run', () => <RiftRun/>],
  ['Hikoya', () => <Story/>],
  ['Ochilish', () => <Reveal/>],
  ['Relic Forge', () => <><div className="cosmic-relic">▱<small>{t('NODIR · NAMUNA')}</small></div><button type="button" className="chip" disabled>{t('Forge · Tez orada')}</button></>],
  ['Star Mail', () => <Note>{t('Namuna xat: “Qishki yulduzlar yaqinlashmoqda.” Haqiqiy xabarlar hali ulanmagan.')}</Note>],
  ['Orbita', () => <><div className="cosmic-grid seven">{[1, 2, 3, 4, 5, 6, 7].map(d => <span key={d}>☆<small>{d}</small></span>)}</div><Note>{t('Kunlik orbita server hisobi ulangach yonadi.')}</Note></>],
]

export function CosmicHub() {
  const [tab, setTab] = useState(0)
  return <section className="ge-feature-card">
    <div className="ge-feature-kicker">{t('KOSMIK SAYOHAT · PREVIEW')}</div><h2>{t('Mashq va kashfiyotlar')}</h2>
    <div className="chips">{TABS.map(([label], i) => <button type="button" key={label} className={tab === i ? 'chip active' : 'chip'} aria-pressed={tab === i} onClick={() => setTab(i)}>{t(label)}</button>)}</div>
    <div key={tab}>{TABS[tab][1]()}</div>
    <Note>{t('GOLD/XP berilmaydi.')}</Note>
  </section>
}
