import { useState } from 'react'
import { t } from './i18n'
import { GameScreen, type Id, type Play } from './Games'

const IDS: (Id | null)[] = ['dragon', 'race', 'tower', 'hunter', 'maze', 'arena']

// Coming-soon games: every picture is drawn in code.
const GAMES: { c: [string, string]; art: string; name: string }[] = [
  { c: ['#FF4B5C', '#0E0609'], name: 'Ajdar parvozi', art: 'M10 62 C28 30 44 34 50 50 C56 34 72 30 90 62 C74 52 68 56 62 66 C58 58 54 60 50 74 C46 60 42 58 38 66 C32 56 26 52 10 62Z' },
  { c: ['#3DDC97', '#070910'], name: 'Tuxum poygasi', art: 'M58 18 C74 18 86 46 86 60 A28 26 0 0 1 30 60 C30 46 42 18 58 18Z M6 40h18v7H6Z M2 56h20v7H2Z M8 72h18v7H8Z' },
  { c: ['#FF4B5C', '#0E0609'], name: 'Oltin qal’a', art: 'M16 84V30h12v10h10V30h10v10h4V30h10v10h10V30h12v54H60V66a10 10 0 0 0-20 0v18Z' },
  { c: ['#6EA0FF', '#070910'], name: 'Kosmik ovchi', art: 'M50 10 C66 26 68 50 62 70 H38 C32 50 34 26 50 10Z M38 52 L20 78 L38 72Z M62 52 L80 78 L62 72Z M42 76 L50 94 L58 76Z' },
  { c: ['#C8DCFF', '#070910'], name: 'Sehrli labirint', art: 'M14 14H86V86H14V34H24V76H76V24H24V14Z M34 34H66V66H34V54H44V56H56V44H34Z' },
  { c: ['#FF4B5C', '#0E0609'], name: 'Klanlar arenasi', art: 'M50 8 L86 22 V48 C86 70 68 86 50 94 C32 86 14 70 14 48 V22Z' },
]

export default function Soon({ play }: { play: Play }) {
  const [open, setOpen] = useState<Id | null>(null)
  return <><div className="soon-grid">{GAMES.map((g, i) => <article className="soon-card" key={i} role={IDS[i] ? 'button' : undefined} onClick={() => IDS[i] && setOpen(IDS[i])} style={{ borderColor: `${g.c[0]}88` }}>
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <defs><radialGradient id={`sg${i}`} cx="50%" cy="35%" r="75%"><stop offset="0" stopColor={g.c[0]} /><stop offset="1" stopColor={g.c[1]} /></radialGradient></defs>
      <rect width="100" height="100" fill={`url(#sg${i})`} />
      <circle cx="18" cy="20" r="1.6" fill="#fff" /><circle cx="84" cy="14" r="1" fill="#fff" /><circle cx="90" cy="78" r="1.4" fill="#fff" />
      <g transform="translate(12 12) scale(.76)"><path d={g.art} fill="#FFCDD4" fillRule="evenodd" stroke="#0E060955" strokeWidth="3" /></g>
    </svg>
    <b>{t(g.name)}</b>
    <small>{IDS[i] ? t('▶ O‘ynash') : t('Ustida ishlanmoqda')}</small>
  </article>)}</div>{open && <GameScreen id={open} play={play} close={() => setOpen(null)} />}</>
}
