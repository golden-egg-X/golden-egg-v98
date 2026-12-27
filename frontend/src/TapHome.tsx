// Home screen: the egg and nothing else. A tap changes the DOM directly instead of React state,
// so fast multi-finger tapping never re-renders the page.
import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { Egg } from 'lucide-react'
import { getLang, t, tx } from './i18n'
import { leagueName } from './Leagues'
import { TonWallet } from './TonWallet'
import { EVOLUTIONS, stageOf, CHEST, FIRES, COSTS, buy, fresh, rates, settle, tapOnce, CLAN_CHESTS, CLAN_MIN_OWN, RANKS, LEAGUES, type Up, type Wallet } from './economy'

type Chest = { member: boolean; clan: number; own: number; opened: number[] }
type EggChoice = { id: string; title: string; need: string; unlocked: boolean }
type Props = {
  day: string; opened: boolean; busy: boolean; haptic: boolean
  eggs: EggChoice[]; eggType: string; onType: (id: string) => void; onOpen: () => void
  friends: number
  war: () => Promise<{ name: string; score: number }[]>
  onShare: (text: string) => void
  onRank: () => void
  chest: (tier?: number) => Promise<Chest>
  check: (chat: string) => Promise<{ status: string }>
  onInvite: () => void
  coins: (body: { taps: number; action?: string }) => Promise<Wallet>
}
const SESSION = 600_000
const CARD: Record<string, Record<string, string>> = {
  uz: { obsidian: 'Obsidian koni', forge: 'Ajdar o‘chog‘i', vault: 'Soya xazinasi', dragon: 'Qora ajdar', ready: 'Airdrop tayyorligi' },
  ru: { obsidian: 'Обсидиановая шахта', forge: 'Кузня дракона', vault: 'Теневое хранилище', dragon: 'Чёрный дракон', ready: 'Готовность к airdrop' },
  en: { obsidian: 'Obsidian mine', forge: 'Dragon forge', vault: 'Shadow vault', dragon: 'Black dragon', ready: 'Airdrop readiness' },
}
const TEXT = {
  uz: { level: 'Daraja', hour: 'soat', energy: 'Energiya', boost: 'Kuchaytirish', daily: 'Kunlik bonus', streak: 'Seriya', close: 'Yopish', tap: 'Tap kuchi', tank: 'Energiya hajmi', nest: 'Inkubator', mine: 'Qora kon', coins: 'Jami tanga', invite: 'Do‘st taklif qilish', days: 'Faol kunlar', friends: 'Taklif qilingan do‘stlar', note: 'Shartlar dastlabki. Token narxi yoki miqdori va’da qilinmaydi.' },
  ru: { level: 'Уровень', hour: 'час', energy: 'Энергия', boost: 'Усилить', daily: 'Бонус дня', streak: 'Серия', close: 'Закрыть', tap: 'Сила тапа', tank: 'Запас энергии', nest: 'Инкубатор', mine: 'Тёмная шахта', coins: 'Всего монет', invite: 'Пригласить друга', days: 'Активные дни', friends: 'Приглашённые друзья', note: 'Условия предварительные. Цена и количество токенов не обещаются.' },
  en: { level: 'Level', hour: 'hour', energy: 'Energy', boost: 'Boost', daily: 'Daily bonus', streak: 'Streak', close: 'Close', tap: 'Tap power', tank: 'Energy tank', nest: 'Incubator', mine: 'Dark mine', coins: 'Total coins', invite: 'Invite a friend', days: 'Active days', friends: 'Invited friends', note: 'Terms are preliminary. No token price or amount is promised.' },
}
const read = (key: string) => { try { return localStorage.getItem(key) } catch { return null } }
const write = (key: string, value: number) => { try { localStorage.setItem(key, String(value)) } catch { /* memory only */ } }

// Last server wallet, so the egg can be tapped the moment the app opens (the server still has the final word).
const walletKey = () => `golden-egg-wallet-${(window as any).Telegram?.WebApp?.initDataUnsafe?.user?.id ?? 'local'}`
const cachedWallet = (): Wallet | null => {
  try { const w = JSON.parse(localStorage.getItem(walletKey()) || 'null'); return w && typeof w.coins === 'number' && w.up ? w : null } catch { return null }
}

export function TapHome({ day, opened, busy, haptic, eggs, eggType, onType, onOpen, coins, friends, onInvite, war, onShare, check, chest, onRank }: Props) {
  const [gift, setGift] = useState<Chest | null>(null)
  const [page, setPage] = useState(0)
  const [joined, setJoined] = useState<Record<string, string>>({})
  const [clans, setClans] = useState<{ name: string; score: number }[]>([])
  const count = useRef(Number(read(`golden-egg-tap-count-${day}`)) || 0)
  const combo = useRef({ now: 0, best: Number(read(`golden-egg-combo-${day}`)) || 0, at: 0 })
  const countEl = useRef<HTMLElement>(null), egg = useRef<HTMLSpanElement>(null), plus = useRef<HTMLSpanElement>(null)
  // Session end as a plain timestamp (0 = no session): no state, so no per-second re-render.
  const session = useRef(0), dirty = useRef(false)
  const [saved] = useState(cachedWallet), synced = useRef(false), box = useRef<DOMRect | null>(null)
  const wallet = useRef<Wallet>(saved ?? { ...fresh(), energy: 0 }), pending = useRef(0), busyNet = useRef(false), ready = useRef(!!saved), coinsEl = useRef<HTMLElement>(null), energyEl = useRef<HTMLElement>(null)
  const bar = useRef<HTMLElement>(null), lvl = useRef<HTMLElement>(null)
  const upEl = useRef<HTMLDivElement>(null), rank = useRef(-1)
  const chestEl = useRef<HTMLElement>(null), fireEl = useRef<HTMLElement>(null)
  const queued = useRef<string[]>([]), evoEl = useRef<HTMLButtonElement>(null)
  const gone = useRef(false), retries = useRef(0)
  const comboEl = useRef<HTMLElement>(null), calm = useRef(0), [away, setAway] = useState(0)
  const [drop, setDrop] = useState(false), [sheet, setSheet] = useState(false), [, redraw] = useState(0)
  const lang = getLang() as string, L = TEXT[lang === 'uz' || lang === 'ru' ? lang : 'en']
  const fmt = (n: number) => Math.floor(n).toLocaleString('en-US')
  const N = lang === 'uz' ? { fire: 'Qora olov', chest: 'Qora quti' } : lang === 'ru' ? { fire: 'Тёмный огонь', chest: 'Чёрный сундук' } : { fire: 'Dark fire', chest: 'Black chest' }
  const X = lang === 'uz' ? { ice: 'Muz tuxum', violet: 'Soya tuxum', blood: 'Qon tuxum', share: 'Natijani ulashish', coins: 'tanga', war: 'Haftalik klanlar jangi', empty: 'Bu hafta hali natija yo‘q.' }
    : lang === 'ru' ? { ice: 'Ледяное яйцо', violet: 'Теневое яйцо', blood: 'Кровавое яйцо', share: 'Поделиться', coins: 'монет', war: 'Война кланов за неделю', empty: 'На этой неделе пока нет результатов.' }
    : { ice: 'Ice egg', violet: 'Shadow egg', blood: 'Blood egg', share: 'Share result', coins: 'coins', war: 'Weekly clan war', empty: 'No results yet this week.' }
  // Paint numbers straight into the DOM: no React render per tap.
  const show = () => {
    const w = wallet.current, r = rates(w)
    if (chestEl.current) chestEl.current.textContent = `${w.taps % CHEST} / ${CHEST}`
    if (fireEl.current) fireEl.current.textContent = w.fire ? `x5: ${w.fire}` : ''
    const i = Math.max(0, RANKS.filter(x => w.total >= x).length - 1), next = RANKS[i + 1]
    if (coinsEl.current) coinsEl.current.textContent = fmt(w.coins)
    if (energyEl.current) energyEl.current.textContent = `${fmt(w.energy)} / ${r.max}`
    if (bar.current) bar.current.style.transform = `scaleX(${next ? (w.total - RANKS[i]) / (next - RANKS[i]) : 1})`
    // Celebrate only a real rank-up, not the first server answer.
    if (ready.current) {
      if (rank.current >= 0 && i > rank.current && upEl.current) {
        upEl.current.textContent = leagueName(i)
        upEl.current.animate?.([{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1)', offset: .2 }, { opacity: 1, offset: .75 }, { opacity: 0, transform: 'scale(1.15)' }], 1600)
      }
      rank.current = i
    }
    if (lvl.current) lvl.current.textContent = leagueName(i)
    if (evoEl.current) {
      const k = lang === 'uz' ? 0 : lang === 'ru' ? 1 : 2, s = stageOf(w.total), goal = EVOLUTIONS[s + 1]
      evoEl.current.textContent = goal ? `${EVOLUTIONS[s].name[k]} › ${goal.name[k]}: ${fmt(goal.need - w.total)}` : EVOLUTIONS[s].name[k]
    }
  }
  // Timers and the pagehide handler are set up once; they must call the latest show() (current language).
  const showRef = useRef(show)
  showRef.current = show
  const flush = async (action?: string) => {
    if (busyNet.current) { if (action) queued.current.push(action); return }
    busyNet.current = true
    const sent = Math.min(pending.current, 2000)
    try {
      const w = await coins({ taps: sent, action })
      pending.current -= sent
      // Replay taps made while the request was on the way.
      for (let i = 0; i < pending.current; i++) tapOnce(w)
      // First answer after opening: show what was earned while the app was closed.
      if (!synced.current) {
        const last = Number(read('golden-egg-last-coins')) || 0
        if (last && w.coins > last) setAway(w.coins - last)
      }
      write('golden-egg-last-coins', w.coins)
      wallet.current = w; ready.current = true; synced.current = true
      try { localStorage.setItem(walletKey(), JSON.stringify(w)) } catch { /* memory only */ }
      showRef.current(); redraw(n => n + 1)
    } catch { /* offline: keep the taps and try again */ } finally {
      busyNet.current = false
      const next = queued.current.shift()
      if (next) void flush(next)
      // The screen is closed, so no timer will send what is left: send it now.
      else if (gone.current && pending.current > 0 && retries.current++ < 3) void flush()
    }
  }
  useEffect(() => {
    let beat = 0
    gone.current = false
    // Tap counters are kept in memory and written at most once a second (and when the app is left), not on every tap.
    const persist = () => {
      if (!dirty.current) return
      dirty.current = false
      write(`golden-egg-tap-count-${day}`, count.current)
      write(`golden-egg-combo-${day}`, combo.current.best)
    }
    const tick = () => {
      box.current = null; settle(wallet.current); showRef.current(); persist()
      beat++
      // Taps waiting: send every 4 s. Nothing to send: a 15 s heartbeat only (fewer server writes, fewer re-renders).
      if (!synced.current || (pending.current > 0 && beat % 4 === 0) || beat % 15 === 0) void flush()
    }
    const hide = () => { persist(); void flush() }
    const onVisibility = () => { if (document.visibilityState === 'hidden') hide() }
    tick()
    const id = window.setInterval(tick, 1000)
    window.addEventListener('pagehide', hide)
    document.addEventListener('visibilitychange', onVisibility)
    return () => { window.clearInterval(id); window.removeEventListener('pagehide', hide); document.removeEventListener('visibilitychange', onVisibility); window.clearTimeout(calm.current); gone.current = true; hide() }
  }, [])

  useEffect(() => {
    session.current = 0
    if (!opened) return
    const key = `golden-egg-tap-session-${day}`
    const at = Number(read(key)) || Date.now()
    write(key, at); session.current = at + SESSION
  }, [opened, day])

  const tap = (x?: number, y?: number) => {
    const at = Date.now(), w = wallet.current
    if (!ready.current) return
    // Measure before writing to the page (and only once a second): avoids a forced layout on every tap.
    if (x !== undefined && !box.current) box.current = plus.current?.parentElement?.getBoundingClientRect() ?? null
    settle(w)
    const gain = tapOnce(w)
    if (!gain) return
    pending.current += 1
    if (w.taps % CHEST === 0 && upEl.current) {
      upEl.current.textContent = `${N.chest} +${fmt(gain)}`
      upEl.current.animate?.([{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1)', offset: .2 }, { opacity: 1, offset: .75 }, { opacity: 0 }], 1600)
    }
    if (plus.current) plus.current.textContent = `+${gain}`
    show()
    // The server-backed daily tap count keeps its own session limit.
    if (at < session.current) {
      count.current += 1; dirty.current = true
    }
    const c = combo.current
    c.now = at - c.at < 850 ? c.now + 1 : 1; c.at = at
    if (c.now > c.best) { c.best = c.now; dirty.current = true }
    const el = comboEl.current
    if (el) {
      el.textContent = c.now >= 10 ? `COMBO ${c.now}` : ''
      const b = el.parentElement!
      b.dataset.heat = c.now >= 50 ? '2' : c.now >= 20 ? '1' : '0'
      window.clearTimeout(calm.current)
      calm.current = window.setTimeout(() => { el.textContent = ''; b.dataset.heat = '0' }, 900)
    }
    // Only transform and opacity: the cheapest things a phone can animate.
    egg.current?.animate?.([{ transform: 'scale(.94)' }, { transform: 'scale(1)' }], 90)
    const p = plus.current
    if (p) {
      const r = box.current
      if (x !== undefined && y !== undefined && r) {
        p.style.left = `${x - r.left}px`; p.style.top = `${y - r.top}px`
      }
      p.animate?.([{ opacity: 1, transform: 'translate(-50%,-60%)' }, { opacity: 0, transform: 'translate(-50%,-180%)' }], 400)
    }
    if (haptic) navigator.vibrate?.(8)
  }
  // pointerdown fires for every finger the moment it touches; click would wait for the lift.
  const down = (e: PointerEvent) => tap(e.clientX, e.clientY)

  const w = wallet.current, r = rates(w), claimed = w.day === day
  const league = LEAGUES[Math.max(0, RANKS.filter(x => w.total >= x).length - 1)]
  const fires = FIRES - (w.fireDay === day ? w.fireUsed || 0 : 0)
  return <section className="egg-home dk">
    <div className="dk-top"><button type="button" className="dk-league" onClick={onRank}><span ref={lvl} /> &rsaquo;</button><span>+{fmt(r.hour)} / {L.hour}</span></div>
    <strong className="dk-coins" ref={coinsEl}>{fmt(w.coins)}</strong>
    <div ref={upEl} className="dk-up" aria-live="polite" />
    <div className="dk-rank"><i ref={bar} /></div>
    <button type="button" className="dk-evo" ref={evoEl} onClick={onRank} />
    <button type="button" className="dk-egg" aria-label={t('Oltin tuxumni tap qilish')}
      onPointerDown={down} onClick={e => { if (e.detail === 0) tap() }} onContextMenu={e => e.preventDefault()}>
      <span ref={egg}><svg viewBox="0 0 200 250" aria-hidden="true">
        <defs><radialGradient id="dkS" cx=".35" cy=".28" r=".8"><stop offset="0" stopColor={league[1]}/><stop offset=".6" stopColor={league[2]}/><stop offset="1" stopColor="#05040a"/></radialGradient>
          <linearGradient id="dkG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={league[1]}/><stop offset="1" stopColor={league[2]}/></linearGradient></defs>
        <path d="M100 6C52 6 14 92 14 154c0 54 38 90 86 90s86-36 86-90C186 92 148 6 100 6z" fill="url(#dkS)" stroke="url(#dkG)" strokeWidth="3"/>
        <path d="M52 96c8-24 28-40 52-42" fill="none" stroke="#ffffff59" strokeWidth="7" strokeLinecap="round"/>
        <path d="M100 232c-30 0-58-14-70-42" fill="none" stroke="#ffffff1f" strokeWidth="4" strokeLinecap="round"/>
      </svg></span>
      <b ref={comboEl} className="dk-combo" aria-hidden="true" />
      <span ref={plus} className="egg-plus" aria-hidden="true">+1</span>
    </button>
    {away > 0 && <button type="button" className="dk-away" onClick={() => setAway(0)}><span>{lang === 'uz' ? 'Siz yo‘qligingizda yig‘ildi' : lang === 'ru' ? 'Накоплено без вас' : 'Earned while away'}</span><b>+{fmt(away)}</b></button>}
    <div className="dk-energy"><span>{L.energy} <b ref={fireEl} /></span><b ref={energyEl}>{fmt(w.energy)} / {r.max}</b></div>
    <div className="dk-row">
      <button type="button" onClick={() => setSheet(true)}>{L.boost}</button>
      <button type="button" onClick={() => { setDrop(true); war().then(setClans).catch(() => {}); chest().then(setGift).catch(() => {}) }}>Airdrop</button>
      <button type="button" disabled={claimed} onClick={() => { void flush('daily') }}>{claimed ? `${L.streak}: ${w.streak}` : L.daily}</button>
    </div>
    {drop && <div className="dk-sheet" role="dialog" aria-label="Airdrop">
      <button type="button" className="dk-close" onClick={() => setDrop(false)}>{L.close}</button>
      <div className="dk-tabs" role="tablist">{(lang === 'uz' ? ['Vazifalar', 'Do‘stlar', 'Klanlar'] : lang === 'ru' ? ['Задания', 'Друзья', 'Кланы'] : ['Tasks', 'Friends', 'Clans']).map((name, i) =>
        <button type="button" role="tab" key={i} aria-selected={page === i} onClick={() => setPage(i)}>{name}</button>)}</div>
      {page === 0 && <>
      {(() => {
        const p = Math.floor((Math.min(1, w.total / 1_000_000) + Math.min(1, (w.days || 0) / 60) + Math.min(1, friends / 3)) / 3 * 100)
        return <div className="dk-ready"><span>{CARD[lang === 'uz' || lang === 'ru' ? lang : 'en'].ready}</span><b>{p}%</b><i style={{ transform: `scaleX(${p / 100})` }} /></div>
      })()}
      {([[L.coins, w.total, 1_000_000], [L.days, w.days || 0, 60], [L.friends, friends, 3]] as const).map(([name, have, need]) => <div className="dk-task" key={name}>
        <span>{name}</span><b>{fmt(Math.min(have, need))} / {fmt(need)}</b><i style={{ transform: `scaleX(${Math.min(1, have / need)})` }} />
      </div>)}
      {([['golden_egg_kanal', lang === 'uz' ? 'Rasmiy kanal' : lang === 'ru' ? 'Официальный канал' : 'Official channel'], ['golden_egg_chat', lang === 'uz' ? 'Rasmiy guruh' : lang === 'ru' ? 'Официальный чат' : 'Official chat']] as const).map(([name, label]) => <div key={name}>
        <button type="button" className="dk-close" onClick={() => {
          const url = `https://t.me/${name}`, tg = window.Telegram?.WebApp
          if (tg?.initData && tg.openTelegramLink) tg.openTelegramLink(url)
          else window.open(url, '_blank', 'noopener')
        }}>{label}</button>
        <button type="button" className="dk-close" onClick={() => {
          const say = (s: string) => setJoined(j => ({ ...j, [name]: s }))
          const M: Record<string, string> = lang === 'uz' ? { ok: '+5,000 tanga olindi', claimed: 'Mukofot olingan', not_joined: 'Avval qo‘shiling', fail: 'Keyinroq urinib ko‘ring' }
            : lang === 'ru' ? { ok: '+5,000 монет получено', claimed: 'Награда получена', not_joined: 'Сначала вступите', fail: 'Попробуйте позже' }
            : { ok: '+5,000 coins received', claimed: 'Already claimed', not_joined: 'Join first', fail: 'Try again later' }
          check(name).then(r => { say(M[r.status] ?? M.fail); void flush() }).catch(() => say(M.fail))
        }}>{joined[name] ?? (lang === 'uz' ? 'Tekshirish: +5,000' : lang === 'ru' ? 'Проверить: +5,000' : 'Check: +5,000')}</button>
      </div>)}
      <p>{L.note}</p>
      <TonWallet />
          </>}
      {page === 1 && <>
      <p>{lang === 'uz' ? 'Qora zanjir: do‘stingiz 2 xil kunda o‘ynab, 1,000 marta tap qilsa, sizga +20,000, unga +5,000. Har 5 faol do‘st uchun yana +100,000.'
        : lang === 'ru' ? 'Тёмная цепь: когда друг сыграет в 2 разных дня и сделает 1,000 тапов, вы получите +20,000, он +5,000. За каждых 5 активных друзей ещё +100,000.'
        : 'Dark chain: when a friend plays on 2 different days and makes 1,000 taps, you get +20,000 and they get +5,000. Every 5 active friends add +100,000.'}</p>
      <button type="button" className="dk-close" onClick={onInvite}>{L.invite}</button>
      <button type="button" className="dk-close" onClick={() => onShare(`Golden Egg: ${lvl.current?.textContent}, ${fmt(w.total)} ${X.coins}`)}>{X.share}</button>
      </>}
      {page === 2 && <>
      {gift && !gift.member && <p>{lang === 'uz' ? 'Sovg‘a qutilari uchun klanga qo‘shiling.' : lang === 'ru' ? 'Вступите в клан, чтобы открывать сундуки.' : 'Join a clan to open chests.'}</p>}
      {gift?.member && <>
        <p>{lang === 'uz' ? `Shu haftadagi hissangiz: ${fmt(gift.own)} / ${fmt(CLAN_MIN_OWN)}` : lang === 'ru' ? `Ваш вклад за неделю: ${fmt(gift.own)} / ${fmt(CLAN_MIN_OWN)}` : `Your share this week: ${fmt(gift.own)} / ${fmt(CLAN_MIN_OWN)}`}</p>
        {CLAN_CHESTS.map(([need, prize], i) => <button type="button" key={need} disabled={gift.opened.includes(i) || gift.clan < need || gift.own < CLAN_MIN_OWN}
          onClick={() => { void chest(i).then(g => { setGift(g); void flush() }).catch(() => {}) }}>
          <b>+{fmt(prize)}<small>{fmt(Math.min(gift.clan, need))} / {fmt(need)}</small></b><em>{gift.opened.includes(i) ? (lang === 'uz' ? 'Ochilgan' : lang === 'ru' ? 'Открыт' : 'Opened') : (lang === 'uz' ? 'Ochish' : lang === 'ru' ? 'Открыть' : 'Open')}</em>
        </button>)}
      </>}
      <h3>{X.war}</h3>
      {clans.length ? clans.map((c, i) => <div className="dk-war" key={c.name}><span>{i + 1}. {c.name}</span><b>{fmt(c.score)}</b></div>) : <p>{X.empty}</p>}
      </>}
    </div>}
    {sheet && <div className="dk-sheet" role="dialog" aria-label={L.boost}>
      <button type="button" className="dk-close" onClick={() => setSheet(false)}>{L.close}</button>
      <button type="button" disabled={!fires || !!w.fire} onClick={() => { void flush('fire'); setSheet(false) }}><b>{N.fire}<small>x5, 100 tap</small></b><em>{fires} / {FIRES}</em></button>
      <div className="dk-energy"><span>{N.chest}</span><b ref={chestEl}>{w.taps % CHEST} / {CHEST}</b></div>
      {(Object.keys(COSTS) as Up[]).map(id => <button type="button" key={id} disabled={w.coins < COSTS[id](w.up[id] ?? 0)} onClick={() => { void flush(id) }}>
        <b>{(L as Record<string, string>)[id] ?? CARD[lang === 'uz' || lang === 'ru' ? lang : 'en'][id]}<small>{L.level} {(w.up[id] ?? 0) + 1}</small></b><em>{fmt(COSTS[id](w.up[id] ?? 0))}</em>
      </button>)}
    </div>}
    {!opened && <div className="egg-actions">
      {eggs.length > 1 && <div className="chips" role="group" aria-label={t('Tuxum turi')}>{eggs.map(e => <button type="button" key={e.id} className={eggType === e.id ? 'chip active' : 'chip'} aria-pressed={eggType === e.id} disabled={busy || !e.unlocked} onClick={() => onType(e.id)}>{e.unlocked ? tx(e.title) : `${tx(e.title)} · ${tx(e.need)}`}</button>)}</div>}
      <button type="button" className="primary-btn" onClick={onOpen} disabled={busy}><Egg size={19}/>{t(busy ? 'OCHILMOQDA...' : 'BUGUNGI TUXUMNI OCHISH')}</button>
    </div>}
  </section>
}
