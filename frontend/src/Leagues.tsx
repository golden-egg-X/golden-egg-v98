import type React from 'react'
import { cachedWallet } from './TapHome'
import { Trophy } from 'lucide-react'
import { Fragment, useEffect, useState } from 'react'
import { COUNTRIES, LEAGUES, RANKS } from './economy'
import { EggArt } from './EggArt'
import { getLang, t } from './i18n'
import { invitedTo } from './invite'
import { local } from './leagueText'
import { Galaxy } from './Galaxy'

const WORDS = {
  uz: { retry: 'Qayta urinish', load: 'Yuklanmoqda...', place: 'Sizning o‘rningiz', here: 'Siz shu ligadasiz', need: (n: string) => `Bu ligaga yana ${n} tanga kerak`, passed: 'Siz bu ligadan o‘tgansiz', empty: 'Bu ligada hali hech kim yo‘q.' },
  ru: { retry: 'Повторить', load: 'Загрузка...', place: 'Ваше место', here: 'Вы в этой лиге', need: (n: string) => `До этой лиги ещё ${n} монет`, passed: 'Вы уже прошли эту лигу', empty: 'В этой лиге пока никого.' },
  en: { retry: 'Retry', load: 'Loading...', place: 'Your place', here: 'You are in this league', need: (n: string) => `${n} more coins to this league`, passed: 'You have passed this league', empty: 'Nobody in this league yet.' },
}

export const leagueName = (i: number) => t(LEAGUES[i][0])

export type LeagueData = { league: number; own: number; mine: number; position: number | null; contact: string | null; rows: { name: string; score: number; contact: string | null; me: boolean }[]; countries: { code: string; players: number; score: number; week: number; name?: string }[]; champion: { code: string; score: number; name?: string } | null; ownName: string | null; invite: { code: string; name: string } | null; countryLink: string | null; country: string | null; me: { taps: number; days: number }; crew: { joined: number; active: number; loyal: number } }
const HEAD: Record<string, [string, string]> = {
  uz: ['Davlatlar jangi', 'o‘yinchi'], ru: ['Война стран', 'игроков'], en: ['Country war', 'players'],
}
// One formatter per language: creating Intl.DisplayNames on every row render is slow on phones.
const names = new Map<string, Intl.DisplayNames>()
const own = new Map<string, string>() // names of player-made countries
// Created on first use: an old WebView without Intl.DisplayNames must not break the app at load.
let englishNames: Intl.DisplayNames | undefined
const english = (code: string) => { try { englishNames ??= new Intl.DisplayNames(['en'], { type: 'region' }); return englishNames.of(code) ?? code } catch { return code } }
const countryName = (code: string) => {
  if (code.startsWith('X')) return own.get(code) ?? code
  const lang = getLang()
  try {
    let dn = names.get(lang)
    if (!dn) { dn = new Intl.DisplayNames([lang], { type: 'region' }); names.set(lang, dn) }
    return dn.of(code) ?? code
  } catch { return code }
}
// Flag emoji from the ISO code: two regional-indicator letters, e.g. UZ -> 🇺🇿.
// Player-made countries (X...) have no real flag, so they get a generic one.
const flagEmoji = (code: string) => code.startsWith('X') ? '\u{1F6A9}' : String.fromCodePoint(...[...code].map(c => 0x1F1E6 + c.charCodeAt(0) - 65))
const flag = (code: string) => <i className="fl" aria-hidden="true" style={{ '--h': (code.charCodeAt(0) * 47 + code.charCodeAt(1) * 13) % 360 } as React.CSSProperties}>{code.startsWith('X') ? '' : code}<span className="fl-emoji">{flagEmoji(code)}</span></i>
const TXT = {
  uz: { find: 'Davlatingiz nomini yozing', invite: 'Vatandoshlarni taklif qilish', wait: 'Davlatni 7 kunda bir marta almashtirish mumkin', fail: 'Qayta urinib ko‘ring', call: 'Golden Egg: men bilan davlatimizni yuqoriga olib chiqing!' },
  ru: { find: 'Напишите название страны', invite: 'Пригласить земляков', wait: 'Страну можно менять раз в 7 дней', fail: 'Попробуйте ещё раз', call: 'Golden Egg: поднимем нашу страну вместе!' },
  en: { find: 'Type your country', invite: 'Invite your people', wait: 'You can change country once in 7 days', fail: 'Try again', call: 'Golden Egg: help our country climb!' },
}
const fmt = (n: number) => Math.floor(n).toLocaleString('en-US')
// Optional Telegram @username, shown when a player taps a name in the league.
const NICK = {
  uz: { tap: 'Telegram username kiriting (ixtiyoriy). Boshqalar sizga shu orqali yozib maslahat so‘rashi mumkin.', ph: '@username', save: 'Saqlash', clear: 'Olib tashlash', none: 'Bu o‘yinchi username kiritmagan.', write: 'Telegram’da yozish', you: 'siz', bad: 'Username 5–32 belgi: harf, raqam yoki _ (harf bilan boshlanadi).', fail: 'Saqlanmadi. Qayta urinib ko‘ring.' },
  ru: { tap: 'Укажите Telegram-username (необязательно). Другие смогут написать вам за советом.', ph: '@username', save: 'Сохранить', clear: 'Убрать', none: 'Этот игрок не указал username.', write: 'Написать в Telegram', you: 'вы', bad: 'Username 5–32 символа: буквы, цифры или _, начинается с буквы.', fail: 'Не сохранилось. Попробуйте ещё раз.' },
  en: { tap: 'Enter your Telegram username (optional). Others can message you for advice.', ph: '@username', save: 'Save', clear: 'Remove', none: 'This player has no username.', write: 'Message on Telegram', you: 'you', bad: 'Username 5–32 characters: letters, digits or _, starting with a letter.', fail: 'Not saved. Try again.' },
}
const NICK_RE = /^[A-Za-z][A-Za-z0-9_]{4,31}$/

// Last answer is kept, so the screen opens instantly and refreshes quietly.
let lastData: LeagueData | null = null
const POPULAR = ['UZ', 'KZ', 'KG', 'TJ', 'RU', 'TR']
const EXTRA = {
  uz: { mine: 'Shu hafta hissangiz', place: 'o‘rin', gap: 'Yuqoriga chiqish uchun', tap: 'Tap qilib yordam berish', change: 'Davlatni almashtirish', top: 'Haftalik reyting' },
  ru: { mine: 'Ваш вклад за неделю', place: 'место', gap: 'До места выше', tap: 'Тапать за страну', change: 'Сменить страну', top: 'Рейтинг недели' },
  en: { mine: 'Your share this week', place: 'place', gap: 'To move up', tap: 'Tap for your country', change: 'Change country', top: 'Weekly ranking' },
}
/** Coins earned this week for the current country, from the last server wallet. */
function myShare(code: string) {
  const w = cachedWallet() as (ReturnType<typeof cachedWallet> & { cweek?: string; ccode?: string; cbase?: number }) | null
  const monday = new Date(); monday.setUTCDate(monday.getUTCDate() - (monday.getUTCDay() + 6) % 7)
  return w && w.ccode === code && w.cweek === monday.toISOString().slice(0, 10) ? Math.max(0, w.total - (w.cbase ?? w.total)) : 0
}

const WAR = {
  uz: ['Haftalik jang tugashiga', 'kun', 'soat', 'Raqib kutilmoqda', 'O‘tgan hafta g‘olibi', 'G‘olib davlatda kamida 1 000 tanga yig‘gan har kimga +50 000 tanga'],
  ru: ['До конца битвы', 'д', 'ч', 'Ждём соперника', 'Победитель прошлой недели', '+50 000 монет каждому из страны-победителя, кто собрал от 1 000'],
  en: ['Weekly battle ends in', 'd', 'h', 'Waiting for a rival', 'Last week’s winner', '+50,000 coins to everyone in the winning country who earned 1,000 or more'],
}
/** The two leading countries face to face. The week ends Monday 00:00 UTC. */
function War({ rows, champion }: { rows: LeagueData['countries']; champion: LeagueData['champion'] }) {
  const lang = getLang() as string, W = local(WAR, 20)
  const end = new Date(); end.setUTCHours(24, 0, 0, 0)
  while (end.getUTCDay() !== 1) end.setUTCDate(end.getUTCDate() + 1)
  const hours = Math.ceil((end.getTime() - Date.now()) / 3_600_000)
  const [a, b] = [...rows].sort((x, y) => y.week - x.week), total = Math.max(0, a?.week ?? 0) + Math.max(0, b?.week ?? 0)
  return <div className="war-card">
    <small>{W[0]}: {Math.floor(hours / 24)} {W[1]} {hours % 24} {W[2]}</small>
    {a && b ? <>
      <div className="war-vs"><span>{flag(a.code)}<b>{fmt(a.week)}</b></span><em>VS</em><span>{flag(b.code)}<b>{fmt(b.week)}</b></span></div>
      <div className="war-bar"><i style={{ width: `${total ? Math.max(0, a.week) / total * 100 : 50}%` }} /></div>
    </> : <p>{W[3]}</p>}
    {champion && <div className="boss-land"><Trophy size={26} aria-hidden="true"/><small>{local({ uz: 'Xo‘jayin davlat', ru: 'Страна-хозяин', en: 'Ruling country' }, 43)}</small><b>{flag(champion.code)} {countryName(champion.code)}</b></div>}
    <small>{W[5]}</small>
  </div>
}

const MAKE = {
  uz: { title: 'O‘z davlatingizni yarating', name: 'Davlat nomi (3–24 belgi)', make: 'Yaratish', link: 'Taklif havolasini yuborish', copy: 'Havolani nusxalash', copied: 'Nusxalandi', join: (n: string) => `${n} davlatiga qo‘shilish`, call: (n: string) => `Golden Egg: ${n} davlatiga qo‘shiling!`, bad: 'Faqat harf, raqam va bo‘sh joy, 3–24 belgi', taken: 'Bu nom band', owned: 'Siz allaqachon davlat yaratgansiz', busy: 'Qayta urinib ko‘ring' },
  ru: { title: 'Создайте свою страну', name: 'Название (3–24 символа)', make: 'Создать', link: 'Отправить приглашение', copy: 'Копировать ссылку', copied: 'Скопировано', join: (n: string) => `Вступить: ${n}`, call: (n: string) => `Golden Egg: вступай в страну ${n}!`, bad: 'Только буквы, цифры и пробелы, 3–24 символа', taken: 'Название занято', owned: 'Вы уже создали страну', busy: 'Попробуйте ещё раз' },
  en: { title: 'Create your own country', name: 'Country name (3–24 characters)', make: 'Create', link: 'Send invite link', copy: 'Copy link', copied: 'Copied', join: (n: string) => `Join ${n}`, call: (n: string) => `Golden Egg: join ${n}!`, bad: 'Letters, numbers and spaces only, 3–24 characters', taken: 'That name is taken', owned: 'You have already created a country', busy: 'Try again' },
}

const WAY = {
  uz: { one: 'Faqat bittasini tanlang. Ikkalasini to‘ldirish shart emas.', pick: 'Tayyor davlatni tanlash', make: 'Yangi davlat yaratish', pickHint: 'Mavjud davlatga qo‘shilasiz: nomini qidiring va ustiga bosing.', makeHint: 'O‘zingiz nom berib yangi davlat ochasiz. Yuqoridan davlat tanlash kerak emas.' },
  ru: { one: 'Выберите только один вариант. Заполнять оба не нужно.', pick: 'Выбрать готовую страну', make: 'Создать новую страну', pickHint: 'Вы вступаете в существующую страну: найдите её и нажмите.', makeHint: 'Вы открываете новую страну со своим названием. Выбирать страну из списка не нужно.' },
  en: { one: 'Choose just one. You don’t need to fill in both.', pick: 'Pick an existing country', make: 'Create a new country', pickHint: 'You join an existing country: find it and tap it.', makeHint: 'You start a new country with your own name. No need to pick one from the list.' },
}

export function Leagues({ view = 'league', load, join, share, create, saveContact }: { view?: 'league' | 'war'; load: (query: string) => Promise<LeagueData>; join: (code: string) => Promise<unknown>; share: (text: string, url?: string) => void; create: (name: string) => Promise<{ status: string }>; saveContact: (username: string | null) => Promise<unknown> }) {
  const [name, setName] = useState(''), [busy, setBusy] = useState(false), invited = invitedTo()
  const [, setTab] = useState(0), tab = view === 'war' ? 1 : 0, [find, setFind] = useState(''), [note, setNote] = useState('')
  const [way, setWay] = useState<'pick' | 'make'>('pick'), [err, setErr] = useState('')
  const lang = getLang() as string, W = local(WORDS, 0)
  const [pick, setPick] = useState<number | null>(null)
  const [data, setData] = useState<LeagueData | null>(lastData), [tick, setTick] = useState(0), [joining, setJoining] = useState(false)
  const [failed, setFailed] = useState(false), [retry, setRetry] = useState(0)
  const [openRow, setOpenRow] = useState<number | null>(null), [draft, setDraft] = useState<string | null>(null)
  const [nickBusy, setNickBusy] = useState(false), [nickErr, setNickErr] = useState('')
  useEffect(() => {
    let stale = false
    setFailed(false)
    load(`?c=${invited}${pick === null ? '' : `&l=${pick}`}`).then(d => { lastData = d; if (!stale) setData(d) }).catch(() => { if (!stale) setFailed(true) })
    return () => { stale = true }
  }, [pick, retry, tick])
  useEffect(() => {
    if (tab !== 1) return
    const id = window.setInterval(() => { if (!document.hidden) setTick(n => n + 1) }, 30_000)
    return () => window.clearInterval(id)
  }, [tab])
  if (failed && !data) return <button type="button" className="primary-btn" onClick={() => setRetry(r => r + 1)}>{W.retry}</button>
  if (!data) return <p>{W.load}</p>
  for (const r of [...data.countries, data.champion, data.invite]) if (r?.name) own.set(r.code, r.name)
  if (data.country && data.ownName) own.set(data.country, data.ownName)
  const M = local(MAKE, 26)
  const found_country = () => {
    setBusy(true); setErr('')
    create(name).then(async r => {
      if (r.status !== 'ok') { setErr(M[r.status as 'bad' | 'taken' | 'owned' | 'busy'] ?? M.busy); return }
      setData(await load('')); setName('')
    }).catch(() => setErr(M.busy)).finally(() => setBusy(false))
  }
  const N = local(NICK, 44)
  // Only the owner can write here; the server takes the player from signed data, not from this screen.
  const saveNick = (value: string | null) => {
    const v = value?.trim().replace(/^@/, '') ?? ''
    if (v && !NICK_RE.test(v)) { setNickErr(N.bad); return }
    setNickBusy(true); setNickErr('')
    saveContact(v || null).then(() => {
      setData(d => d && { ...d, contact: v || null, rows: d.rows.map(r => r.me ? { ...r, contact: v || null } : r) })
      setDraft(null)
    }).catch(() => setNickErr(N.fail)).finally(() => setNickBusy(false))
  }
  const shown = pick ?? data.own, need = RANKS[shown] - data.mine
  const C = local(TXT, 9), head = local(HEAD, 7)
  const found = find.trim() ? COUNTRIES.filter(c => `${c} ${countryName(c)} ${english(c)}`.toLowerCase().includes(find.trim().toLowerCase())).slice(0, 20) : []
  const choose = (code: string) => {
    if (joining) return
    setJoining(true); setErr('')
    join(code).then(() => load(`?c=${invited}`)).then(d => { lastData = d; setData(d); setFind(''); if (d.country !== code) setErr(C.wait) }).catch(() => setErr(C.fail)).finally(() => setJoining(false))
  }
  const X = local(EXTRA, 14)
  const at = data.countries.findIndex(c => c.code === data.country), above = at > 0 ? data.countries[at - 1] : null
  const picker = <>
    <input className="lg-find" value={find} maxLength={40} placeholder={C.find} aria-label={C.find} onChange={e => setFind(e.target.value)} />
    <div className="cw-grid">{(find.trim() ? found : POPULAR.filter(c => COUNTRIES.includes(c))).map(code => <button type="button" className="chip" key={code} disabled={joining} onClick={() => choose(code)}>{flag(code)} {countryName(code)}</button>)}</div>
  </>
  // Two separate ways to get a country: only the selected one is on screen.
  const Y = local(WAY, 38)
  const chooser = <div className="war-card">
    <p>{Y.one}</p>
    <div className="cw-ways">{(['pick', 'make'] as const).map(k => <button type="button" key={k} aria-pressed={way === k} onClick={() => { setWay(k); setErr(''); setFind(''); setName('') }}>{Y[k]}</button>)}</div>
    <small>{way === 'pick' ? Y.pickHint : Y.makeHint}</small>
    {way === 'pick' ? picker : <>
      <input className="lg-find" value={name} maxLength={24} placeholder={M.name} aria-label={M.name} onChange={e => setName(e.target.value)} />
      <button type="button" className="primary-btn cw-wide" disabled={busy || name.trim().length < 3} onClick={found_country}>{M.make}</button>
    </>}
    {err && <p role="status">{err}</p>}
  </div>
  return <div>
    {tab === 0 && <>
    {data.own > 0 && <button type="button" className="chip" onClick={() => share(`GOLDEN EGG: ${leagueName(data.own)}. ${fmt(data.mine)}`)}>{lang === 'uz' ? 'Ligamni ulashish' : lang === 'ru' ? 'Поделиться лигой' : 'Share my league'}</button>}
    <div className="lg-grid">{LEAGUES.map(([name, light, dark], i) =>
      <button type="button" key={name} aria-pressed={shown === i} onClick={() => setPick(i)}>
        <i className="lg-egg" aria-hidden="true"><EggArt tier={i} /></i>{leagueName(i)}<small style={{ color: '#C9CCD6' }}>{fmt(RANKS[i])}+</small>
      </button>)}</div>
    <p className="lg-you">{shown === data.own ? (data.position ? `${W.place}: ${data.position}` : W.here)
      : need > 0 ? W.need(fmt(need)) : W.passed}</p>
    {data.league !== shown && (failed ? <button type="button" className="chip" onClick={() => setRetry(r => r + 1)}>{W.retry}</button> : <p>{W.load}</p>)}
      {data.league === shown && data.rows.map((r, i) => <Fragment key={i}>
        <div className="dk-war"><em className={`rk r${i + 1}`}>{i + 1}</em>
          <button type="button" className="lg-name" aria-expanded={openRow === i} onClick={() => { setOpenRow(openRow === i ? null : i); setDraft(null); setNickErr('') }}>{r.name}{r.me && <small> · {N.you}</small>}</button>
          <b>{fmt(r.score)}</b></div>
        {openRow === i && <div className="war-card lg-nick" role="region" aria-label={r.name}>
          {r.me ? <>
            <p>{N.tap}</p>
            <input className="lg-find" value={draft ?? data.contact ?? ''} maxLength={33} placeholder={N.ph} aria-label={N.ph} onChange={e => setDraft(e.target.value)} />
            <div className="cw-ways">
              <button type="button" className="primary-btn" disabled={nickBusy} onClick={() => saveNick(draft ?? data.contact ?? '')}>{N.save}</button>
              {data.contact && <button type="button" className="chip" disabled={nickBusy} onClick={() => saveNick(null)}>{N.clear}</button>}
            </div>
          </> : r.contact ? <>
            <b>@{r.contact}</b>
            <p><a className="chip" href={`https://t.me/${r.contact}`} target="_blank" rel="noopener noreferrer">{N.write}</a></p>
          </> : <p>{N.none}</p>}
          {nickErr && openRow === i && <p role="status">{nickErr}</p>}
        </div>}
      </Fragment>)}
    {data.league === shown && !data.rows.length && <p>{W.empty}</p>}
    </>}
    {tab === 1 && <>
      <War rows={data.countries} champion={data.champion} />
      {data.invite && data.invite.code !== data.country && <button type="button" className="primary-btn cw-wide" disabled={joining} onClick={() => choose(data.invite!.code)}>{M.join(data.invite.name)}</button>}
      {data.country ? <div className="war-card cw-me">
        <b>{flag(data.country)} {countryName(data.country)}{at >= 0 && `, ${at + 1}-${X.place}`}</b>
        <p>{X.mine}: <strong>{fmt(myShare(data.country))}</strong></p>
        {above && <p>{X.gap}: <strong>{fmt(above.week - data.countries[at].week + 1)}</strong></p>}
        <button type="button" className="primary-btn cw-wide" onClick={() => document.querySelector<HTMLButtonElement>('.bottom-nav button')?.click()}>{X.tap}</button>
        <button type="button" className="chip" onClick={() => data.countryLink ? share(M.call(countryName(data.country!)), data.countryLink) : share(C.call)}>{C.invite}</button>
        {data.countryLink && <button type="button" className="chip" onClick={() => { (navigator.clipboard ? navigator.clipboard.writeText(data.countryLink!) : Promise.reject(new Error('clipboard'))).then(() => setNote(M.copied)).catch(() => setNote(data.countryLink!)) }}>{M.copy}</button>}
      </div> : chooser}
      {note && <p role="status">{note}</p>}
      <h3 className="cw-title">{X.top}</h3>
      {data.countries.length ? data.countries.slice(0, 20).map((c, i) => <div className={c.code === data.country ? 'dk-war cw-own' : 'dk-war'} key={c.code}>
        <em className={`rk r${i + 1}`}>{i + 1}</em><span>{flag(c.code)} {countryName(c.code)} <small>{fmt(c.players)} {head[1]}</small></span><b>{fmt(c.week)}</b>
        <i className={c.week > 0 ? 'cw-live' : 'cw-live idle'} style={{ '--d': `${0.45 + i * 0.025}s` } as React.CSSProperties} aria-hidden="true"><i /><i /><i /><i /></i></div>) : <p>—</p>}
      {data.country && <details className="cw-more"><summary>{X.change}</summary>{chooser}</details>}
    </>}
  </div>
}
