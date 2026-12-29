// Airdrop panel, now on the Profil screen. Progress comes from the last saved wallet (the Home
// screen keeps it current). Every claim is decided by the server, then the profile is reloaded.
import { useEffect, useRef, useState } from 'react'
import { getLang, t } from './i18n'
import { CLAN_CHESTS, CLAN_MIN_OWN, RANKS, friendRate } from './economy'
import { leagueName } from './Leagues'
import { cachedWallet } from './TapHome'
import { TonWallet } from './TonWallet'

export type Chest = { member: boolean; clan: number; own: number; opened: number[] }
type Clan = { name: string; score: number }

type Props = {
  friends: number
  check: (chat: string) => Promise<{ status: string }>
  chest: (tier?: number) => Promise<Chest>
  war: () => Promise<Clan[]>
  onChanged: () => Promise<void>
  onInvite: () => void
  onShare: (text: string) => void
}

const TEXT = {
  uz: { ready: 'Airdrop tayyorligi', note: 'Shartlar dastlabki. Token narxi yoki miqdori va’da qilinmaydi.', coins: 'Jami tanga', days: 'Faol kunlar', friends: 'Taklif qilingan do‘stlar', invite: 'Do‘st taklif qilish', share: 'Natijani ulashish', coinWord: 'tanga', tabs: ['Vazifalar', 'Do‘stlar', 'Klanlar'], channels: ['Rasmiy kanal', 'Rasmiy guruh'], check: 'Tekshirish: +5,000', msg: { ok: '+5,000 tanga olindi', claimed: 'Mukofot olingan', not_joined: 'Avval qo‘shiling', fail: 'Keyinroq urinib ko‘ring' }, joinClan: 'Sovg‘a qutilari uchun klanga qo‘shiling.', shareOf: 'Shu haftadagi hissangiz', opened: 'Ochilgan', open: 'Ochish', war: 'Haftalik klanlar jangi', empty: 'Bu hafta hali natija yo‘q.' },
  ru: { ready: 'Готовность к airdrop', note: 'Условия предварительные. Цена и количество токенов не обещаются.', coins: 'Всего монет', days: 'Активные дни', friends: 'Приглашённые друзья', invite: 'Пригласить друга', share: 'Поделиться', coinWord: 'монет', tabs: ['Задания', 'Друзья', 'Кланы'], channels: ['Официальный канал', 'Официальный чат'], check: 'Проверить: +5,000', msg: { ok: '+5,000 монет получено', claimed: 'Награда получена', not_joined: 'Сначала вступите', fail: 'Попробуйте позже' }, joinClan: 'Вступите в клан, чтобы открывать сундуки.', shareOf: 'Ваш вклад за неделю', opened: 'Открыт', open: 'Открыть', war: 'Война кланов за неделю', empty: 'На этой неделе пока нет результатов.' },
  en: { ready: 'Airdrop readiness', note: 'Terms are preliminary. No token price or amount is promised.', coins: 'Total coins', days: 'Active days', friends: 'Invited friends', invite: 'Invite a friend', share: 'Share result', coinWord: 'coins', tabs: ['Tasks', 'Friends', 'Clans'], channels: ['Official channel', 'Official chat'], check: 'Check: +5,000', msg: { ok: '+5,000 coins received', claimed: 'Already claimed', not_joined: 'Join first', fail: 'Try again later' }, joinClan: 'Join a clan to open chests.', shareOf: 'Your share this week', opened: 'Opened', open: 'Open', war: 'Weekly clan war', empty: 'No results yet this week.' },
}

const openChannel = (name: string) => {
  const url = `https://t.me/${name}`, tg = window.Telegram?.WebApp
  if (tg?.initData && tg.openTelegramLink) tg.openTelegramLink(url)
  else window.open(url, '_blank', 'noopener')
}

export function Airdrop({ friends, check, chest, war, onChanged, onInvite, onShare }: Props) {
  const lang = getLang() as string
  const s = TEXT[lang === 'uz' || lang === 'ru' ? lang : 'en']
  const fmt = (n: number) => Math.floor(n).toLocaleString('en-US')
  const [page, setPage] = useState(0)
  const [gift, setGift] = useState<Chest | null>(null)
  const [clans, setClans] = useState<Clan[]>([])
  const [joined, setJoined] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const acting = useRef(new Set<string>())

  useEffect(() => {
    war().then(setClans).catch(() => {})
    chest().then(setGift).catch(() => setFailed(true))
  }, [])

  const w = cachedWallet()
  const total = w?.total ?? 0
  const days = w?.days || 0
  const ready = Math.floor((Math.min(1, total / 1_000_000) + Math.min(1, days / 60) + Math.min(1, friends / 3)) / 3 * 100)
  const level = leagueName(Math.max(0, RANKS.filter(x => total >= x).length - 1))
  const goals: [string, number, number][] = [[s.coins, total, 1_000_000], [s.days, days, 60], [s.friends, friends, 3]]
  const CHANNELS = [['golden_egg_kanal', s.channels[0]], ['golden_egg_chat', s.channels[1]]] as const
  const M: Record<string, string> = s.msg

  const verify = (name: string) => {
    const say = (msg: string) => setJoined(j => ({ ...j, [name]: msg }))
    if (acting.current.has(name)) return
    acting.current.add(name); say('…')
    check(name).then(r => { say(M[r.status] ?? M.fail); void onChanged().catch(() => {}) }).catch(() => say(M.fail)).finally(() => acting.current.delete(name))
  }
  const claim = (i: number) => {
    if (acting.current.has('chest')) return
    acting.current.add('chest'); setBusy(true); setFailed(false)
    chest(i).then(g => { setGift(g); return onChanged() }).catch(() => setFailed(true)).finally(() => { acting.current.delete('chest'); setBusy(false) })
  }

  return <section className="admin-panel airdrop-panel">
    <div className="admin-heading"><div><span className="admin-kicker">AIRDROP</span><h2>{s.ready}</h2></div><span className="admin-lock">{ready}%</span></div>
    <progress aria-label={s.ready} value={ready} max={100}/>
    <div className="chips" role="tablist">{s.tabs.map((name, i) => <button type="button" role="tab" key={name} className={page === i ? 'chip active' : 'chip'} aria-selected={page === i} onClick={() => setPage(i)}>{name}</button>)}</div>

    {page === 0 && <>
      {goals.map(([name, have, need]) => <div key={name}>
        <div className="admin-row"><span>{name}</span><b>{fmt(Math.min(have, need))} / {fmt(need)}</b></div>
        <progress aria-label={name} value={Math.min(have, need)} max={need}/>
      </div>)}
      {CHANNELS.map(([id, label]) => <div className="chips" key={id}>
        <button type="button" className="chip" onClick={() => openChannel(id)}>{label}</button>
        <button type="button" className="chip" disabled={busy} onClick={() => verify(id)}>{joined[id] ?? s.check}</button>
      </div>)}
      <p className="small-note">{s.note}</p>
      <TonWallet />
    </>}

    {page === 1 && <>
      <div className="admin-row"><span>{t('Bitta do‘st uchun mukofot')}<small> · {t('1 000 tap va 2 kun o‘yin')}</small></span><b>+{fmt(friendRate(0))}</b></div>
      <p className="small-note">{t('Do‘stingiz topgan tanganing 5% i sizga qo‘shiladi.')}</p>
      <div className="chips">
        <button type="button" className="chip" onClick={onInvite}>{s.invite}</button>
        <button type="button" className="chip" onClick={() => onShare(`Golden Egg: ${level}, ${fmt(total)} ${s.coinWord}`)}>{s.share}</button>
      </div>
    </>}

    {page === 2 && <>
      {failed && <p className="small-note" role="alert">{M.fail}</p>}
      {gift && !gift.member && <p className="small-note">{s.joinClan}</p>}
      {gift?.member && <>
        <p className="small-note">{s.shareOf}: {fmt(gift.own)} / {fmt(CLAN_MIN_OWN)}</p>
        {CLAN_CHESTS.map(([need, prize], i) => <div className="admin-row" key={need}>
          <span>+{fmt(prize)}<small>{fmt(Math.min(gift.clan, need))} / {fmt(need)}</small></span>
          <button type="button" className="chip" disabled={busy || gift.opened.includes(i) || gift.clan < need || gift.own < CLAN_MIN_OWN} onClick={() => claim(i)}>{gift.opened.includes(i) ? s.opened : s.open}</button>
        </div>)}
      </>}
      <h3 className="admin-subtitle">{s.war}</h3>
      {clans.length ? clans.map((c, i) => <div className="dk-war" key={c.name}><em className={`rk r${i + 1}`}>{i + 1}</em><span>{c.name}</span><b>{fmt(c.score)}</b></div>) : <p className="small-note">{s.empty}</p>}
    </>}
  </section>
}
