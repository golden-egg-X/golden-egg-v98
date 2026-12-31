import { useState, type CSSProperties } from 'react'
import { t } from './i18n'
import { GameScreen, hubStats, say, type Id, type Play } from './Games'

// Order matches the art below: the first four are playable.
const IDS: (Id | null)[] = ['dragon', 'hunter', 'piano', 'ninja']
const TRIES = 5

// Games hub: every picture is drawn in code.
const GAMES: { c: [string, string]; art: string; name: string }[] = [
  { c: ['#FF4B5C', '#0E0609'], name: 'Ajdar parvozi', art: 'M10 62 C28 30 44 34 50 50 C56 34 72 30 90 62 C74 52 68 56 62 66 C58 58 54 60 50 74 C46 60 42 58 38 66 C32 56 26 52 10 62Z' },
  { c: ['#6EA0FF', '#070910'], name: 'Kosmik ovchi', art: 'M50 10 C66 26 68 50 62 70 H38 C32 50 34 26 50 10Z M38 52 L20 78 L38 72Z M62 52 L80 78 L62 72Z M42 76 L50 94 L58 76Z' },
  { c: ['#FFD36A', '#070910'], name: 'Pianino', art: 'M12 18H88V82H12Z M26 24V76H30V24Z M48 24V76H52V24Z M70 24V76H74V24Z' },
  { c: ['#FF9A3D', '#070910'], name: 'Tuxum ninja', art: 'M50 14C66 14 78 42 78 58A28 28 0 0 1 22 58C22 42 34 14 50 14Z M10 82L86 14L92 20L16 88Z' },
]

export default function Soon({ play }: { play: Play }) {
  const [open, setOpen] = useState<Id | null>(null)
  // Read on every render: the numbers change when a game closes.
  const stats = hubStats()
  const playable = IDS.filter(Boolean).length
  const used = IDS.reduce((n, id) => n + (id ? TRIES - stats.left[id] : 0), 0)
  return <>
    <section className="gh-summary" aria-label={say('Bugungi natijalar', 'Итоги дня', 'Today')}>
      <div><span>{say('Bugun', 'Сегодня', 'Today')}</span><b>{used}/{playable * TRIES}</b><small>{say('urinish', 'попыток', 'tries')}</small></div>
      <div><span>{say('Daraja', 'Уровень', 'Level')}</span><b>{stats.level}</b></div>
      <div><span>♤</span><b>{stats.total.toLocaleString('en-US')}</b></div>
    </section>
    <div className="soon-grid">{GAMES.map((g, i) => {
      const id = IDS[i]
      const left = id ? stats.left[id] : 0, best = id ? stats.best[id] : 0, over = !!id && left <= 0
      return <article className={`soon-card gh-card${over ? ' gh-over' : ''}`} key={i} role={id ? 'button' : undefined} tabIndex={id ? 0 : undefined}
        onClick={() => id && setOpen(id)}
        onKeyDown={e => { if (id && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); setOpen(id) } }}
        style={{ borderColor: `${g.c[0]}88`, '--accent': g.c[0] } as CSSProperties}>
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <defs><radialGradient id={`sg${i}`} cx="50%" cy="35%" r="75%"><stop offset="0" stopColor={g.c[0]} /><stop offset="1" stopColor={g.c[1]} /></radialGradient></defs>
          <rect width="100" height="100" fill={`url(#sg${i})`} />
          <circle cx="18" cy="20" r="1.6" fill="#fff" /><circle cx="84" cy="14" r="1" fill="#fff" /><circle cx="90" cy="78" r="1.4" fill="#fff" />
          <g transform="translate(12 12) scale(.76)"><path d={g.art} fill="#FFCDD4" fillRule="evenodd" stroke="#0E060955" strokeWidth="3" /></g>
        </svg>
        <div className="gh-body">
          <b>{t(g.name)}</b>
          {id && <div className="gh-pips" aria-hidden="true">{Array.from({ length: TRIES }, (_, k) => <i key={k} className={k < left ? 'on' : ''} />)}</div>}
          <small>{best > 0 ? `${say('Rekord', 'Рекорд', 'Best')}: ${best}` : say('Hali rekord yo‘q', 'Рекорда пока нет', 'No best score yet')}</small>
          <span className="gh-cta">{!id ? t('Ustida ishlanmoqda') : over ? say('Ertaga qayting', 'Завтра снова', 'Back tomorrow') : t('▶ O‘ynash')}</span>
        </div>
      </article>
    })}</div>
    {open && <GameScreen id={open} play={play} close={() => setOpen(null)} />}
  </>
}
