import { EggArt } from './EggArt'
// Home screen: the egg and nothing else. A tap changes the DOM directly instead of React state,
// so fast multi-finger tapping never re-renders the page.
import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { Egg, Swords } from 'lucide-react'
import { getLang, t, tx } from './i18n'
import { leagueName } from './Leagues'
import { EVOLUTIONS, stageOf, CHEST, FIRES, COSTS, buy, fresh, rates, settle, tapOnce, RANKS, LEAGUES, type Up, type Wallet } from './economy'

type EggChoice = { id: string; title: string; need: string; unlocked: boolean }
type Props = {
  day: string; opened: boolean; busy: boolean; haptic: boolean
  eggs: EggChoice[]; eggType: string; onType: (id: string) => void; onOpen: () => void
  onRank: () => void
  onWar: () => void
  coins: (body: { taps: number; batch?: string; action?: string }) => Promise<Wallet>
  echo: { found: boolean; lore: string | null }
  onEcho: () => Promise<boolean>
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
const write = (key: string, value: number | string) => { try { localStorage.setItem(key, String(value)) } catch { /* memory only */ } }

// Last server wallet, so the egg can be tapped the moment the app opens (the server still has the final word).
const walletKey = () => `golden-egg-wallet-${(window as any).Telegram?.WebApp?.initDataUnsafe?.user?.id ?? 'local'}`
export const cachedWallet = (): Wallet | null => {
  try { const w = JSON.parse(localStorage.getItem(walletKey()) || 'null'); return w && typeof w.coins === 'number' && w.up ? w : null } catch { return null }
}

// Shared by every mount of this screen: unsent taps survive a tab switch and only one request runs at a time.
const unsent = { current: 0 }, sending = { current: false }
// Unsent taps also live on disk, so closing the app does not lose them.
const pendingKey = () => `${walletKey()}-pending`, batchKey = () => `${walletKey()}-batch`
let restored = false
let greeted = false // "earned while away" is shown once per app start
const lastKey = () => `${walletKey()}-last`
// Write to the page only when the text really changed.
const put = (el: Element | null, text: string) => { if (el && el.textContent !== text) el.textContent = text }

export function TapHome({ day, opened, busy, haptic, eggs, eggType, onType, onOpen, coins, onRank, onWar, echo, onEcho }: Props) {
  const count = useRef(Number(read(`golden-egg-tap-count-${day}`)) || 0)
  const combo = useRef({ now: 0, best: Number(read(`golden-egg-combo-${day}`)) || 0, at: 0 })
  const countEl = useRef<HTMLElement>(null), egg = useRef<HTMLSpanElement>(null), plus = useRef<HTMLSpanElement>(null)
  // Session end as a plain timestamp (0 = no session): no state, so no per-second re-render.
  const session = useRef(0), dirty = useRef(false)
  const [saved] = useState(() => {
    if (!restored) { restored = true; unsent.current = Number(read(pendingKey())) || 0 }
    const w = cachedWallet()
    if (w) for (let i = 0; i < unsent.current; i++) tapOnce(w)
    return w
  }), synced = useRef(false), box = useRef<DOMRect | null>(null)
  const wallet = useRef<Wallet>(saved ?? { ...fresh(), energy: 0 }), pending = unsent, busyNet = sending, ready = useRef(!!saved), coinsEl = useRef<HTMLElement>(null), energyEl = useRef<HTMLElement>(null)
  const bar = useRef<HTMLElement>(null), lvl = useRef<HTMLElement>(null)
  const upEl = useRef<HTMLDivElement>(null), rank = useRef(-1)
  const chestEl = useRef<HTMLElement>(null), fireEl = useRef<HTMLElement>(null)
  const queued = useRef<string[]>([]), doing = useRef(''), evoEl = useRef<HTMLButtonElement>(null)
  const gone = useRef(false), retries = useRef(0), fails = useRef(0)
  const comboEl = useRef<HTMLElement>(null), calm = useRef(0), [away, setAway] = useState(0)
  const [sheet, setSheet] = useState(false), [, redraw] = useState(0)
  const [echoOpen, setEchoOpen] = useState(false)
  // Echo Hunt: a quick signal from the Home screen. Opens the lore sheet once today's signal is known.
  const openEcho = async () => { if (await onEcho()) setEchoOpen(true) }
  const lang = getLang() as string, L = TEXT[lang === 'uz' || lang === 'ru' ? lang : 'en']
  const fmt = (n: number) => Math.floor(n).toLocaleString('en-US')
  const N = lang === 'uz' ? { fire: 'Qora olov', chest: 'Qora quti' } : lang === 'ru' ? { fire: 'Тёмный огонь', chest: 'Чёрный сундук' } : { fire: 'Dark fire', chest: 'Black chest' }
  const X = lang === 'uz' ? { ice: 'Muz tuxum', violet: 'Soya tuxum', blood: 'Qon tuxum', share: 'Natijani ulashish', coins: 'tanga', war: 'Haftalik klanlar jangi', empty: 'Bu hafta hali natija yo‘q.' }
    : lang === 'ru' ? { ice: 'Ледяное яйцо', violet: 'Теневое яйцо', blood: 'Кровавое яйцо', share: 'Поделиться', coins: 'монет', war: 'Война кланов за неделю', empty: 'На этой неделе пока нет результатов.' }
    : { ice: 'Ice egg', violet: 'Shadow egg', blood: 'Blood egg', share: 'Share result', coins: 'coins', war: 'Weekly clan war', empty: 'No results yet this week.' }
  const goalEl = useRef<HTMLButtonElement>(null), rings = useRef<HTMLSpanElement>(null), ring = useRef(0), buzz = useRef(0), sparks = useRef<HTMLSpanElement>(null), spark = useRef(0)
  const upName = (id: Up) => (L as Record<string, string>)[id] ?? CARD[lang === 'uz' || lang === 'ru' ? lang : 'en'][id]
  const G = lang === 'uz' ? { hour: 'soatiga', ready: 'Kuchaytirish tayyor', left: 'qoldi' } : lang === 'ru' ? { hour: 'в час', ready: 'Улучшение доступно', left: 'осталось' } : { hour: 'per hour', ready: 'Upgrade ready', left: 'to go' }
  // Paint numbers straight into the DOM: no React render per tap.
  const show = () => {
    const w = wallet.current, r = rates(w)
    put(chestEl.current, `${w.taps % CHEST} / ${CHEST}`)
    put(fireEl.current, w.fire ? `x5: ${w.fire}` : '')
    const i = Math.max(0, RANKS.filter(x => w.total >= x).length - 1), next = RANKS[i + 1]
    put(coinsEl.current, fmt(w.coins))
    put(energyEl.current, `${fmt(w.energy)} / ${r.max}`)
    if (bar.current) bar.current.style.transform = `scaleX(${next ? (w.total - RANKS[i]) / (next - RANKS[i]) : 1})`
    // Nearest upgrade: a visible next goal.
    const g = goalEl.current
    if (g) {
      const [id, cost] = (Object.keys(COSTS) as Up[]).map(k => [k, COSTS[k](w.up[k] ?? 0)] as const).reduce((a, b) => b[1] < a[1] ? b : a)
      const done = w.coins >= cost
      g.dataset.ready = done ? '1' : '0'
      g.style.setProperty('--p', String(Math.min(1, w.coins / cost)))
      put(g, `${done ? G.ready : upName(id)}: ${done ? upName(id) : `${fmt(cost - w.coins)} ${G.left}`}`)
    }
    // Celebrate only a real rank-up, not the first server answer.
    if (ready.current) {
      if (rank.current >= 0 && i > rank.current && upEl.current) {
        upEl.current.textContent = leagueName(i)
        upEl.current.animate?.([{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1)', offset: .2 }, { opacity: 1, offset: .75 }, { opacity: 0, transform: 'scale(1.15)' }], 1600)
      }
      rank.current = i
    }
    put(lvl.current, leagueName(i))
    if (evoEl.current) {
      const k = lang === 'uz' ? 0 : lang === 'ru' ? 1 : 2, s = stageOf(w.total), goal = EVOLUTIONS[s + 1]
      put(evoEl.current, goal ? `${EVOLUTIONS[s].name[k]} › ${goal.name[k]}: ${fmt(goal.need - w.total)}` : EVOLUTIONS[s].name[k])
    }
  }
  // Timers and the pagehide handler are set up once; they must call the latest show() (current language).
  const showRef = useRef(show)
  showRef.current = show
  const flush = async (action?: string) => {
    if (busyNet.current) {
      // The same purchase tapped twice while waiting must not be bought twice.
      if (action && action !== doing.current && !queued.current.includes(action)) { queued.current.push(action); redraw(n => n + 1) }
      return
    }
    busyNet.current = true
    doing.current = action ?? ''
    if (action) redraw(n => n + 1)
    // A batch keeps its id until the server answers, so a resend is never counted twice.
    let batch: { id: string; n: number } | null = null
    try { batch = JSON.parse(read(batchKey()) || 'null') } catch { /* new batch */ }
    // An action always gets a batch id, so a lost answer can never repeat the purchase.
    if (!batch && (pending.current > 0 || action)) {
      batch = { id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`, n: Math.min(pending.current, 2000) }
      write(pendingKey(), pending.current); write(batchKey(), JSON.stringify(batch))
    }
    const sent = batch?.n ?? 0
    try {
      const w = await coins({ taps: sent, batch: batch?.id, action })
      // The server reports how many taps it accepted; the rest stay pending and go out again, so none is silently lost.
      const got = (w as Wallet & { applied?: number }).applied
      pending.current = Math.max(0, pending.current - (typeof got === 'number' ? got : sent))
      write(pendingKey(), pending.current)
      try { localStorage.removeItem(batchKey()) } catch { /* memory only */ }
      // First answer after the app starts: what was earned while it was closed (before adding new taps).
      if (!greeted) {
        greeted = true
        const last = Number(read(lastKey())) || 0
        if (last && w.coins > last) setAway(w.coins - last)
      }
      // Cache the server's own numbers; unsent taps are added on top when the screen opens.
      try { localStorage.setItem(walletKey(), JSON.stringify(w)) } catch { /* memory only */ }
      // Replay taps made while the request was on the way.
      for (let i = 0; i < pending.current; i++) tapOnce(w)
      write(lastKey(), w.coins)
      wallet.current = w; ready.current = true; synced.current = true; fails.current = 0
      showRef.current(); redraw(n => n + 1)
    } catch {
      // Taps are kept and sent again. A button action is not repeated, so tell the player.
      // After several failures say so, instead of letting the player think it is saved.
      if (++fails.current >= 3 && !action && upEl.current) {
        upEl.current.textContent = lang === 'uz' ? 'Hali saqlanmadi' : lang === 'ru' ? 'Пока не сохранено' : 'Not saved yet'
        upEl.current.animate?.([{ opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: 1, offset: .8 }, { opacity: 0 }], 2000)
      }
      if (action && upEl.current) {
        upEl.current.textContent = lang === 'uz' ? 'Bajarilmadi, qayta bosing' : lang === 'ru' ? 'Не вышло, нажмите ещё раз' : 'Failed, tap again'
        upEl.current.animate?.([{ opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: 1, offset: .8 }, { opacity: 0 }], 2000)
      }
    } finally {
      busyNet.current = false
      doing.current = ''
      if (action) redraw(n => n + 1)
      const next = queued.current.shift()
      if (next) void flush(next)
      // The screen is closed, so no timer will send what is left: send it now.
      else if (gone.current && pending.current > 0 && retries.current++ < 3) void flush()
    }
  }
  const waiting = (id: string) => doing.current === id || queued.current.includes(id)
  useEffect(() => {
    let beat = 0
    gone.current = false
    // Tap counters are kept in memory and written at most once a second (and when the app is left), not on every tap.
    const persist = () => {
      write(pendingKey(), pending.current)
      if (!dirty.current) return
      dirty.current = false
      write(`golden-egg-tap-count-${day}`, count.current)
      write(`golden-egg-combo-${day}`, combo.current.best)
    }
    const tick = () => {
      box.current = null; settle(wallet.current); showRef.current(); persist()
      beat++
      // Taps waiting: send every 4 s. Nothing to send: a 15 s heartbeat only (fewer server writes, fewer re-renders).
      // While the server fails, wait 2, 4, 8 ... 30 s, so a large audience does not hammer it every second.
      const n = fails.current
      if (n ? beat % Math.min(30, 2 ** n) === 0 : !synced.current || (pending.current > 0 && beat % 4 === 0) || beat % 15 === 0) void flush()
    }
    const hide = () => { persist(); if (ready.current) write(lastKey(), wallet.current.coins); void flush() }
    const onVisibility = () => { if (document.visibilityState === 'hidden') hide() }
    tick()
    const id = window.setInterval(tick, 1000)
    window.addEventListener('pagehide', hide)
    const online = () => { fails.current = 0; void flush() }
    window.addEventListener('online', online)
    document.addEventListener('visibilitychange', onVisibility)
    return () => { window.clearInterval(id); window.removeEventListener('pagehide', hide); window.removeEventListener('online', online); document.removeEventListener('visibilitychange', onVisibility); window.clearTimeout(calm.current); gone.current = true; hide() }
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
    const tilt = x !== undefined && box.current ? Math.max(-1, Math.min(1, (x - box.current.left) / box.current.width * 2 - 1)) : 0
    egg.current?.animate?.([{ transform: `scale(1.04,.91) rotate(${tilt * 6}deg)` }, { transform: `scale(.97,1.04) rotate(${-tilt * 2}deg)`, offset: .55 }, { transform: 'none' }], 220)
    const p = plus.current
    if (p) {
      const r = box.current
      if (x !== undefined && y !== undefined && r) {
        p.style.left = `${x - r.left}px`; p.style.top = `${y - r.top}px`
      }
      p.animate?.([{ opacity: 1, transform: 'translate(-50%,-60%)' }, { opacity: 0, transform: 'translate(-50%,-180%)' }], 400)
    }
    // A ring under the finger, reused from a fixed pool (no new DOM nodes).
    const host = rings.current, rect = box.current
    if (host && rect && x !== undefined && y !== undefined) {
      const el = host.children[ring.current++ % host.children.length] as HTMLElement
      el.style.left = `${x - rect.left}px`; el.style.top = `${y - rect.top}px`
      el.animate?.([{ opacity: .9, transform: 'scale(.3)' }, { opacity: 0, transform: 'scale(1.8)' }], 350)
    }
    // Sparks fly from the finger: a fixed pool, transform and opacity only.
    const fx = sparks.current
    if (fx && rect && x !== undefined && y !== undefined) for (let i = 0; i < 3; i++) {
      const el = fx.children[spark.current++ % fx.children.length] as HTMLElement
      const angle = Math.random() * 6.283, far = 45 + Math.random() * 75
      el.style.left = `${x - rect.left}px`; el.style.top = `${y - rect.top}px`
      el.animate?.([{ opacity: 1, transform: 'translate(0,0) scale(1)' }, { opacity: 0, transform: `translate(${Math.cos(angle) * far}px,${Math.sin(angle) * far + 40}px) scale(.2)` }], 520)
    }
    // Telegram haptics also work on iPhone; throttled so fast tapping never stutters.
    if (haptic && at - buzz.current > 70) {
      buzz.current = at
      const h = (window as any).Telegram?.WebApp?.HapticFeedback
      try { if (h) h.impactOccurred('light'); else navigator.vibrate?.(8) } catch { /* unsupported */ }
    }
  }
  // pointerdown fires for every finger the moment it touches; click would wait for the lift.
  const down = (e: PointerEvent) => tap(e.clientX, e.clientY)

  const w = wallet.current, r = rates(w), claimed = w.day === day
  const league = LEAGUES[Math.max(0, RANKS.filter(x => w.total >= x).length - 1)]
  const fires = FIRES - (w.fireDay === day ? w.fireUsed || 0 : 0)
  return <section className="egg-home dk">
    <div className="dk-top"><button type="button" className="dk-league" onClick={onRank}><span ref={lvl} /> &rsaquo;</button><button type="button" className="echo-signal dk-echo" aria-label={t('Sirli signal previewini ochish')} onClick={openEcho}>{echoOpen ? '✦' : '⌁'}</button><span>+{fmt(r.hour)} / {L.hour}</span></div>
    <strong className="dk-coins" ref={coinsEl}>{fmt(w.coins)}</strong>
    <div ref={upEl} className="dk-up" aria-live="polite" />
    <div className="dk-rank"><i ref={bar} /></div>
    <button type="button" className="dk-evo" ref={evoEl} onClick={onRank} />
    <button type="button" className="war-btn" onClick={onWar}><Swords size={15} aria-hidden="true"/> {lang === 'uz' ? 'Davlatlar jangi' : lang === 'ru' ? 'Война стран' : 'Country war'} &rsaquo;</button>
    <button type="button" className="dk-egg" aria-label={t('Oltin tuxumni tap qilish')}
      onPointerDown={down} onClick={e => { if (e.detail === 0) tap() }} onContextMenu={e => e.preventDefault()}>
      <span ref={egg}><EggArt tier={LEAGUES.indexOf(league)} /></span>
      <b ref={comboEl} className="dk-combo" aria-hidden="true" />
      <span ref={rings} className="ob-rings" aria-hidden="true"><i/><i/><i/><i/><i/><i/></span>
      <span ref={sparks} className="ob-sparks" aria-hidden="true">{Array.from({ length: 12 }, (_, i) => <i key={i} />)}</span>
      <span ref={plus} className="egg-plus" aria-hidden="true">+1</span>
    </button>
    {away > 0 && <button type="button" className="dk-away" onClick={() => setAway(0)}><span>{lang === 'uz' ? 'Siz yo‘qligingizda yig‘ildi' : lang === 'ru' ? 'Накоплено без вас' : 'Earned while away'}</span><b>+{fmt(away)}</b></button>}
    <div className="dk-energy"><span>{L.energy} <b ref={fireEl} /></span><b ref={energyEl}>{fmt(w.energy)} / {r.max}</b></div>
    <button type="button" className="ob-goal" ref={goalEl} onClick={() => setSheet(true)} />
    <div className="dk-row">
      <button type="button" onClick={() => setSheet(true)}>{L.boost}</button>
      <button type="button" disabled={claimed || waiting('daily')} onClick={() => { void flush('daily') }}>{claimed ? `${L.streak}: ${w.streak}` : L.daily}</button>
    </div>
    {echoOpen && <div className="dk-sheet" role="dialog" aria-label={t('Sirli signal previewini ochish')}>
      <button type="button" className="dk-close" onClick={() => setEchoOpen(false)}>{L.close}</button>
      {echo.lore && <div className="echo-lore"><b>{t('Qadimiy tuxum xotirasi')}</b><p>{echo.lore}</p><small>{t('Bugungi signal topildi · mukofotsiz kashfiyot')}</small></div>}
    </div>}
    {sheet && <div className="dk-sheet" role="dialog" aria-label={L.boost}>
      <button type="button" className="dk-close" onClick={() => setSheet(false)}>{L.close}</button>
      <button type="button" disabled={!fires || !!w.fire || waiting('fire')} onClick={() => { void flush('fire'); setSheet(false) }}><b>{N.fire}<small>x5, 100 tap</small></b><em>{fires} / {FIRES}</em></button>
      <div className="dk-energy"><span>{N.chest}</span><b ref={chestEl}>{w.taps % CHEST} / {CHEST}</b></div>
      {(Object.keys(COSTS) as Up[]).map(id => <button type="button" key={id} disabled={w.coins < COSTS[id](w.up[id] ?? 0) || waiting(id)} onClick={() => { void flush(id) }}>
        <b>{(L as Record<string, string>)[id] ?? CARD[lang === 'uz' || lang === 'ru' ? lang : 'en'][id]}<small>{L.level} {(w.up[id] ?? 0) + 1}</small></b><em>{fmt(COSTS[id](w.up[id] ?? 0))}</em>
      </button>)}
    </div>}
    {!opened && <div className="egg-actions">
      {eggs.length > 1 && <div className="chips" role="group" aria-label={t('Tuxum turi')}>{eggs.map(e => <button type="button" key={e.id} className={eggType === e.id ? 'chip active' : 'chip'} aria-pressed={eggType === e.id} disabled={busy || !e.unlocked} onClick={() => onType(e.id)}>{e.unlocked ? tx(e.title) : `${tx(e.title)} · ${tx(e.need)}`}</button>)}</div>}
      <button type="button" className="primary-btn" onClick={onOpen} disabled={busy}><Egg size={19}/>{t(busy ? 'OCHILMOQDA...' : 'BUGUNGI TUXUMNI OCHISH')}</button>
    </div>}
  </section>
}
