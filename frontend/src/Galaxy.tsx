// Evolution path, discoveries and the player's crew. Read-only: it grants no coins.
import { EVOLUTIONS, stageOf } from './economy'
import { getLang } from './i18n'
import type { LeagueData } from './Leagues'

const TXT = {
  uz: { road: 'Tuxum galaktikasi', found: 'Kashfiyotlar', crew: 'Yaratuvchi statistikasi', joined: 'Havoladan kelgan', active: '1,000 tap qilgan', loyal: '3 kun o‘ynagan', taps: 'tap', days: 'faol kun', friends: 'do‘st', coins: 'tanga', invite: 'Havolani ulashish' },
  ru: { road: 'Галактика яиц', found: 'Открытия', crew: 'Статистика автора', joined: 'Пришли по ссылке', active: 'Сделали 1,000 тапов', loyal: 'Играли 3 дня', taps: 'тапов', days: 'активных дней', friends: 'друзей', coins: 'монет', invite: 'Поделиться ссылкой' },
  en: { road: 'Egg galaxy', found: 'Discoveries', crew: 'Creator stats', joined: 'Joined by your link', active: 'Made 1,000 taps', loyal: 'Played 3 days', taps: 'taps', days: 'active days', friends: 'friends', coins: 'coins', invite: 'Share link' },
}
const fmt = (n: number) => Math.floor(n).toLocaleString('en-US')

export function Galaxy({ data, share }: { data: LeagueData; share: (text: string) => void }) {
  const lang = getLang() as string, i = lang === 'uz' ? 0 : lang === 'ru' ? 1 : 2, T = TXT[lang === 'uz' || lang === 'ru' ? lang : 'en']
  const stage = stageOf(data.mine)
  const found = [
    ...[100, 1_000, 10_000, 100_000].map(n => [n, data.me.taps, T.taps] as const),
    ...[3, 7, 30].map(n => [n, data.me.days, T.days] as const),
    ...[1, 5, 25].map(n => [n, data.crew.joined, T.friends] as const),
  ]
  return <>
    <h3>{T.road}</h3>
    {EVOLUTIONS.map((e, n) => <div className={n <= stage ? 'gx on' : 'gx'} key={e.need}>
      <i style={{ background: `radial-gradient(circle at 35% 30%, ${e.color}, #070910 75%)` }} />
      <span>{e.name[i]}<small>{fmt(Math.min(data.mine, e.need))} / {fmt(e.need)} {T.coins}</small></span>
    </div>)}
    <h3>{T.found} {found.filter(([need, have]) => have >= need).length}/{found.length}</h3>
    <div className="gx-grid">{found.map(([need, have, unit]) => <div className={have >= need ? 'on' : ''} key={unit + need}><b>{fmt(need)}</b><small>{unit}</small></div>)}</div>
    <h3>{T.crew}</h3>
    {([[T.joined, data.crew.joined], [T.active, data.crew.active], [T.loyal, data.crew.loyal]] as const).map(([name, n]) => <div className="dk-war" key={name}><span>{name}</span><b>{fmt(n)}</b></div>)}
    <button type="button" className="primary-btn" onClick={() => share('GOLDEN EGG')}>{T.invite}</button>
  </>
}
