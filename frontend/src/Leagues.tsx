import { useEffect, useState } from 'react'
import { COUNTRIES, LEAGUES, RANKS } from './economy'
import { getLang } from './i18n'
import { Galaxy } from './Galaxy'

const WORDS = {
  uz: { retry: 'Qayta urinish', load: 'Yuklanmoqda...', place: 'Sizning o‘rningiz', here: 'Siz shu ligadasiz', need: (n: string) => `Bu ligaga yana ${n} tanga kerak`, passed: 'Siz bu ligadan o‘tgansiz', empty: 'Bu ligada hali hech kim yo‘q.' },
  ru: { retry: 'Повторить', load: 'Загрузка...', place: 'Ваше место', here: 'Вы в этой лиге', need: (n: string) => `До этой лиги ещё ${n} монет`, passed: 'Вы уже прошли эту лигу', empty: 'В этой лиге пока никого.' },
  en: { retry: 'Retry', load: 'Loading...', place: 'Your place', here: 'You are in this league', need: (n: string) => `${n} more coins to this league`, passed: 'You have passed this league', empty: 'Nobody in this league yet.' },
}

const NAMES: Record<string, string[]> = {
  ru: ['Бронза', 'Серебро', 'Золото', 'Платина', 'Алмаз', 'Чёрный дракон'],
  en: ['Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Black dragon'],
}
export const leagueName = (i: number) => {
  const lang = getLang() as string
  return lang === 'uz' ? LEAGUES[i][0] : NAMES[lang === 'ru' ? 'ru' : 'en'][i]
}

export type LeagueData = { league: number; own: number; mine: number; position: number | null; rows: { name: string; score: number }[]; countries: { code: string; players: number; score: number }[]; country: string | null; me: { taps: number; days: number }; crew: { joined: number; active: number; loyal: number } }
const HEAD: Record<string, [string, string]> = {
  uz: ['Davlatlar reytingi', 'o‘yinchi'], ru: ['Рейтинг стран', 'игроков'], en: ['Country ranking', 'players'],
}
// One formatter per language: creating Intl.DisplayNames on every row render is slow on phones.
const names = new Map<string, Intl.DisplayNames>()
const countryName = (code: string) => {
  const lang = getLang()
  try {
    let dn = names.get(lang)
    if (!dn) { dn = new Intl.DisplayNames([lang], { type: 'region' }); names.set(lang, dn) }
    return dn.of(code) ?? code
  } catch { return code }
}
const flag = (code: string) => String.fromCodePoint(...[...code].map(c => 0x1F1A5 + c.charCodeAt(0)))
const TXT = {
  uz: { find: 'Davlatingiz nomini yozing', invite: 'Vatandoshlarni taklif qilish', wait: 'Davlatni 7 kunda bir marta almashtirish mumkin', fail: 'Qayta urinib ko‘ring', call: 'Golden Egg: men bilan davlatimizni yuqoriga olib chiqing!' },
  ru: { find: 'Напишите название страны', invite: 'Пригласить земляков', wait: 'Страну можно менять раз в 7 дней', fail: 'Попробуйте ещё раз', call: 'Golden Egg: поднимем нашу страну вместе!' },
  en: { find: 'Type your country', invite: 'Invite your people', wait: 'You can change country once in 7 days', fail: 'Try again', call: 'Golden Egg: help our country climb!' },
}
const fmt = (n: number) => Math.floor(n).toLocaleString('en-US')

export function Leagues({ load, join, share }: { load: (query: string) => Promise<LeagueData>; join: (code: string) => Promise<unknown>; share: (text: string) => void }) {
  const [tab, setTab] = useState(0), [find, setFind] = useState(''), [note, setNote] = useState('')
  const lang = getLang() as string, W = WORDS[lang === 'uz' || lang === 'ru' ? lang : 'en']
  const [pick, setPick] = useState<number | null>(null)
  const [data, setData] = useState<LeagueData | null>(null)
  const [failed, setFailed] = useState(false), [retry, setRetry] = useState(0)
  useEffect(() => {
    let stale = false
    setFailed(false)
    load(pick === null ? '' : `?l=${pick}`).then(d => { if (!stale) setData(d) }).catch(() => { if (!stale) setFailed(true) })
    return () => { stale = true }
  }, [pick, retry])
  if (failed) return <button type="button" className="primary-btn" onClick={() => setRetry(r => r + 1)}>{W.retry}</button>
  if (!data) return <p>{W.load}</p>
  const shown = pick ?? data.own, need = RANKS[shown] - data.mine
  const C = TXT[lang === 'uz' || lang === 'ru' ? lang : 'en'], head = HEAD[lang === 'uz' || lang === 'ru' ? lang : 'en']
  const found = find.trim() ? COUNTRIES.filter(c => countryName(c).toLowerCase().includes(find.trim().toLowerCase())).slice(0, 6) : []
  const choose = (code: string) => {
    setNote('')
    join(code).then(() => load('')).then(d => { setData(d); setFind(''); if (d.country !== code) setNote(C.wait) }).catch(() => setNote(C.fail))
  }
  return <div>
    <div className="dk-tabs" role="tablist">{[lang === 'uz' ? 'Liga' : lang === 'ru' ? 'Лиги' : 'Leagues', head[0], lang === 'uz' ? 'Galaktika' : lang === 'ru' ? 'Галактика' : 'Galaxy'].map((name, i) =>
      <button type="button" role="tab" className="chip" key={i} aria-selected={tab === i} onClick={() => setTab(i)}>{name}</button>)}</div>
    {tab === 0 && <>
    {data.own > 0 && <button type="button" className="chip" onClick={() => share(`GOLDEN EGG: ${leagueName(data.own)}. ${fmt(data.mine)}`)}>{lang === 'uz' ? 'Ligamni ulashish' : lang === 'ru' ? 'Поделиться лигой' : 'Share my league'}</button>}
    <div className="lg-grid">{LEAGUES.map(([name, light, dark], i) =>
      <button type="button" key={name} aria-pressed={shown === i} onClick={() => setPick(i)}>
        <i style={{ background: `radial-gradient(circle at 35% 30%, ${light}, ${dark} 75%)` }} />{leagueName(i)}<small>{fmt(RANKS[i])}+</small>
      </button>)}</div>
    <p className="lg-you">{shown === data.own ? (data.position ? `${W.place}: ${data.position}` : W.here)
      : need > 0 ? W.need(fmt(need)) : W.passed}</p>
    {data.league === shown && data.rows.map((r, i) => <div className="dk-war" key={i}><span>{i + 1}. {r.name}</span><b>{fmt(r.score)}</b></div>)}
    {data.league === shown && !data.rows.length && <p>{W.empty}</p>}
    </>}
    {tab === 2 && <Galaxy data={data} share={share} />}
    {tab === 1 && <>
      {data.country && <p className="lg-you">{flag(data.country)} {countryName(data.country)}</p>}
      {data.country && <button type="button" className="primary-btn" onClick={() => share(C.call)}>{C.invite}</button>}
      <input className="lg-find" value={find} maxLength={40} placeholder={C.find} aria-label={C.find} onChange={e => setFind(e.target.value)} />
      {found.map(code => <button type="button" className="chip" key={code} onClick={() => choose(code)}>{flag(code)} {countryName(code)}</button>)}
      {note && <p role="status">{note}</p>}
      {data.countries.length ? data.countries.map((c, i) => <div className="dk-war" key={c.code}>
        <span>{i + 1}. {flag(c.code)} {countryName(c.code)} <small>{fmt(c.players)} {head[1]}</small></span><b>{fmt(c.score)}</b></div>) : <p>—</p>}
    </>}
  </div>
}
