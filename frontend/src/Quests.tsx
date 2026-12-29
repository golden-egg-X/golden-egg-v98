// V99: the former preview panels as playable, cosmetic-only games. No GOLD, XP or ledger changes.
import { useEffect, useRef, useState } from 'react'
import { t } from './i18n'

const get = (k: string) => { try { return localStorage.getItem(k) } catch { return null } }
const put = (k: string, v: string) => { try { localStorage.setItem(k, v) } catch { /* memory only */ } }
const tapsAll = () => {
  try { return Object.keys(localStorage).filter(k => k.startsWith('golden-egg-tap-count-')).reduce((n, k) => n + (Number(localStorage.getItem(k)) || 0), 0) } catch { return 0 }
}

export function Starfall({ clan }: { clan?: string }) {
  const [left, setLeft] = useState(0)
  const [score, setScore] = useState(0)
  const [x, setX] = useState(50)
  const [best, setBest] = useState(() => Number(get('golden-egg-starfall-best')) || 0)
  const last = useRef(-1)
  useEffect(() => {
    if (!left) return
    const id = window.setTimeout(() => { setLeft(left - 1); setX(8 + Math.random() * 84) }, 1000)
    return () => window.clearTimeout(id)
  }, [left])
  useEffect(() => {
    if (score > best) { setBest(score); put('golden-egg-starfall-best', String(score)) }
  }, [score, best])
  const hit = () => { if (last.current !== left) { last.current = left; setScore(s => s + 1) } }
  return <section className="ge-feature-card clan-starfall-panel">
    <h2>{t('Birgalikda yulduz yoqing')}</h2>
    {clan && <b>{t('{0} klani', clan)}</b>}
    <p className="ge-feature-muted">{t('20 soniyada tushayotgan yulduzlarni tuting. Mukofotsiz.')}</p>
    <div className="clan-starfall-sky">{left > 0 && <button type="button" key={left} className="catch-star" style={{ left: `${x}%` }} onPointerDown={e => { e.currentTarget.style.visibility = 'hidden'; hit() }} aria-label={t('Yulduzlar yo‘li')}><svg viewBox="0 0 24 24" width="34" height="34" fill="currentColor" aria-hidden="true"><path d="M12 2l3 6.6 7 .8-5.2 4.8 1.4 7.1L12 17.8l-6.2 3.5 1.4-7.1L2 9.4l7-.8z" /></svg></button>}</div>
    {left > 0
      ? <p role="status">{left}s · {score}</p>
      : <><p className="ge-feature-muted">{t('Tutildi: {0} · rekord {1}', score, best)}</p><button type="button" className="primary-btn" onClick={() => { setScore(0); last.current = -1; setLeft(20) }}>{t('Boshlash')}</button></>}
  </section>
}

const REALMS: [string, string, string, number][] = [['golden', 'Golden Citadel', '○', 0], ['bronze', 'Bronze Grove', '▼', 500], ['silver', 'Silver Tides', '●', 2000], ['crystal', 'Crystal Expanse', '■', 5000], ['cosmic', 'Cosmic Rift', '□', 10000]]

export const applyRealm = () => { document.documentElement.dataset.realm = get('golden-egg-realm') || 'golden' }

// Vazifalar sahifasi: 5 olam (ko‘rinish tanlash).
export function Adventure() {
  const [realm, setRealm] = useState(() => get('golden-egg-realm') || 'golden')
  const total = tapsAll()
  return <>
    <section className="ge-feature-card realm-panel">
      <h2>{t('Cheksiz galaktika')}</h2>
      <div className="realm-grid">{REALMS.map(([id, name, icon, need]) => <button type="button" key={id} data-realm-card={id} disabled={total < need} className={`realm-card ${realm === id ? 'is-selected' : ''}`} onClick={() => { setRealm(id); put('golden-egg-realm', id); applyRealm() }}><span className="realm-art">{icon}</span><b>{name}</b><small>{total < need ? t('Jami {0} tapda ochiladi', need) : t('Ochilgan')}</small></button>)}</div>
    </section>
  </>
}
