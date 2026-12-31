import { EggArt } from './EggArt'
// Home screen: the egg and nothing else. A tap changes the DOM directly instead of React state,
// so fast multi-finger tapping never re-renders the page.
import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { Egg, Swords } from 'lucide-react'
import { getLang, t, tx } from './i18n'
import { leagueName } from './Leagues'
import { EVOLUTIONS, stageOf, CHEST, FIRES, COSTS, CARDS, buy, fresh, rates, settle, tapOnce, RANKS, LEAGUES, type Up, type Wallet } from './economy'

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
const NF = new Intl.NumberFormat('en-US')
const WEAK = ((navigator as { deviceMemory?: number }).deviceMemory ?? 8) <= 3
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

// While a finger is tapping, the looping glows pause, so the tap feedback gets the whole frame budget.
// They resume 450 ms after the last tap. Only class toggles here: no React state, no re-render.
let quietTimer = 0
const markTapping = () => {
  const root = document.documentElement
  if (!root.classList.contains('tapping')) root.classList.add('tapping')
  window.clearTimeout(quietTimer)
  quietTimer = window.setTimeout(() => root.classList.remove('tapping'), 450)
}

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
  const lang = getLang() as string
  const L = { level: t('Daraja'), hour: t('soat'), energy: t('Energiya'), boost: t('Kuchaytirish'), daily: t('Kunlik bonus'), streak: t('Seriya'), close: t('Oynani yopish') }
  const fmt = (n: number) => NF.format(Math.floor(n))
  const N = { fire: t('Qora olov'), chest: t('Qora quti') }
  const goalEl = useRef<HTMLButtonElement>(null), rings = useRef<HTMLSpanElement>(null), ring = useRef(0), buzz = useRef(0), sparks = useRef<HTMLSpanElement>(null), spark = useRef(0)
  const UPGRADES: Record<Up, string> = { tap: 'Tap kuchi', tank: 'Energiya hajmi', nest: 'Inkubator', mine: 'Qora kon', obsidian: 'Obsidian koni', forge: 'Ajdar o‘chog‘i', vault: 'Soya xazinasi', dragon: 'Qora ajdar' }
  const upName = (id: Up) => t(UPGRADES[id])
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
      if (g.dataset.ready !== (done ? '1' : '0')) g.dataset.ready = done ? '1' : '0'
      g.style.setProperty('--p', String(Math.min(1, w.coins / cost)))
      put(g, done ? `${t('Kuchaytirish tayyor')}: ${upName(id)}` : `${upName(id)}: ${t('{0} qoldi', fmt(cost - w.coins))}`)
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
      const s = stageOf(w.total), goal = EVOLUTIONS[s + 1]
      put(evoEl.current, goal ? `${t(EVOLUTIONS[s].name[0])} › ${t(goal.name[0])}: ${fmt(goal.need - w.total)}` : t(EVOLUTIONS[s].name[0]))
    }
  }
  // Timers and the pagehide handler are set up once; they must call the latest show() (current language).
  const showRef = useRef(show)
  showRef.current = show
  // Several fingers can tap within one frame: the numbers are painted once per frame, not once per tap.
  const frame = useRef(0), sparkAt = useRef(0)
  const queueShow = () => { if (!frame.current) frame.current = requestAnimationFrame(() => { frame.current = 0; showRef.current() }) }
  const sheetOpen = useRef(false), warned = useRef(0)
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
      // The server already counted up to "now". Use the phone's clock from here on: a phone that runs
      // fast would otherwise invent energy and coins that the server then rejects.
      w.at = Date.now()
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
        upEl.current.textContent = t('Hali saqlanmadi')
        upEl.current.animate?.([{ opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: 1, offset: .8 }, { opacity: 0 }], 2000)
      }
      if (action && upEl.current) {
        upEl.current.textContent = t('Bajarilmadi, qayta bosing')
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
      // Upgrade buttons unlock while the sheet is open, not only after the next server answer.
      if (sheetOpen.current) redraw(n => n + 1)
      beat++
      // Taps waiting: send every 4 s. Nothing to send: a 15 s heartbeat only (fewer server writes, fewer re-renders).
      // While the server fails, wait 2, 4, 8 ... 30 s, so a large audience does not hammer it every second.
      const n = fails.current
      if (n ? beat % Math.min(30, 2 ** n) === 0 : !synced.current || (pending.current > 0 && beat % 4 === 0) || beat % 15 === 0) void flush()
    }
    const hide = () => { persist(); if (ready.current) write(lastKey(), wallet.current.coins); void flush() }
    const onVisibility = () => { if (document.visibilityState === 'hidden') hide() }
    tick()
    // Hidden page: nothing to paint and hide() already saved everything, so the timer stays idle.
    const id = window.setInterval(() => { if (!document.hidden) tick() }, 1000)
    window.addEventListener('pagehide', hide)
    const online = () => { fails.current = 0; void flush() }
    window.addEventListener('online', online)
    document.addEventListener('visibilitychange', onVisibility)
    return () => { window.clearInterval(id); window.removeEventListener('pagehide', hide); window.removeEventListener('online', online); document.removeEventListener('visibilitychange', onVisibility); window.clearTimeout(calm.current); cancelAnimationFrame(frame.current); frame.current = 0; gone.current = true; hide() }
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
    if (!ready.current) {
      // The first server answer has not arrived yet: say so, instead of looking frozen.
      if (upEl.current && at - warned.current > 2000) {
        warned.current = at
        upEl.current.textContent = t('Yuklanmoqda...')
        upEl.current.animate?.([{ opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: 1, offset: .75 }, { opacity: 0 }], 1400)
      }
      return
    }
    markTapping()
    // Measure before writing to the page (and only once a second): avoids a forced layout on every tap.
    if (x !== undefined && !box.current) box.current = plus.current?.parentElement?.getBoundingClientRect() ?? null
    settle(w)
    const gain = tapOnce(w)
    if (!gain) {
      // Say why nothing happens, otherwise an empty battery looks like a frozen app.
      if (upEl.current && at - warned.current > 2000) {
        warned.current = at
        upEl.current.textContent = t('Energiya tugadi')
        upEl.current.animate?.([{ opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: 1, offset: .75 }, { opacity: 0 }], 1400)
      }
      return
    }
    pending.current += 1
    if (w.taps % CHEST === 0 && upEl.current) {
      upEl.current.textContent = `${N.chest} +${fmt(gain)}`
      upEl.current.animate?.([{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1)', offset: .2 }, { opacity: 1, offset: .75 }, { opacity: 0 }], 1600)
    }
    if (plus.current) plus.current.textContent = `+${gain}`
    queueShow()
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
      const heat = c.now >= 50 ? '2' : c.now >= 20 ? '1' : '0'
      if (b.dataset.heat !== heat) b.dataset.heat = heat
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
    if (!WEAK && at - sparkAt.current > 60 && fx && rect && x !== undefined && y !== undefined && (sparkAt.current = at)) for (let i = 0; i < 3; i++) {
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
  sheetOpen.current = sheet
  // pointerdown fires for every finger the moment it touches; click would wait for the lift.
  const down = (e: PointerEvent) => tap(e.clientX, e.clientY)

  const w = wallet.current, r = rates(w), claimed = w.day === day
  const league = LEAGUES[Math.max(0, RANKS.filter(x => w.total >= x).length - 1)]
  const fires = FIRES - (w.fireDay === day ? w.fireUsed || 0 : 0)
  return <section className={opened ? 'egg-home dk' : 'egg-home dk hatching'}>
    <div className="dk-top"><button type="button" className="dk-league" onClick={onRank}><span ref={lvl} /> &rsaquo;</button><button type="button" className="echo-signal dk-echo" aria-label={t('Sirli signal previewini ochish')} onClick={openEcho}>{echoOpen ? '✦' : '⌁'}</button><span>+{fmt(r.hour)} / {L.hour}</span></div>
    <strong className="dk-coins" ref={coinsEl}>{fmt(w.coins)}</strong>
    <div ref={upEl} className="dk-up" aria-live="polite" />
    <div className="dk-rank"><i ref={bar} /></div>
    <button type="button" className="dk-evo" ref={evoEl} onClick={onRank} />
    <button type="button" className="war-btn" onClick={onWar}><Swords size={15} aria-hidden="true"/> {t('Davlatlar jangi')} &rsaquo;</button>
    <button type="button" className="dk-egg" aria-label={t('Oltin tuxumni tap qilish')}
      onPointerDown={down} onClick={e => { if (e.detail === 0) tap() }} onContextMenu={e => e.preventDefault()}>
      <span ref={egg}><EggArt tier={LEAGUES.indexOf(league)} /></span>
      <b ref={comboEl} className="dk-combo" aria-hidden="true" />
      <span ref={rings} className="ob-rings" aria-hidden="true"><i/><i/><i/><i/><i/><i/></span>
      <span ref={sparks} className="ob-sparks" aria-hidden="true">{Array.from({ length: 12 }, (_, i) => <i key={i} />)}</span>
      <span ref={plus} className="egg-plus" aria-hidden="true">+1</span>
    </button>
    {away > 0 && <button type="button" className="dk-away" onClick={() => setAway(0)}><span>{t('Siz yo‘qligingizda yig‘ildi')}</span><b>+{fmt(away)}</b></button>}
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
        <b>{upName(id)}<small>{L.level} {(w.up[id] ?? 0) + 1}</small>{id in CARDS && <small>+{fmt(CARDS[id as keyof typeof CARDS] * (w.up[id] ?? 0))} → +{fmt(CARDS[id as keyof typeof CARDS] * ((w.up[id] ?? 0) + 1))} / {L.hour}</small>}</b><em>{fmt(COSTS[id](w.up[id] ?? 0))}</em>
      </button>)}
    </div>}
    {!opened && <div className="egg-actions">
      {eggs.length > 1 && <div className="chips" role="group" aria-label={t('Tuxum turi')}>{eggs.map(e => <button type="button" key={e.id} className={eggType === e.id ? 'chip active' : 'chip'} aria-pressed={eggType === e.id} disabled={busy || !e.unlocked} onClick={() => onType(e.id)}>{e.unlocked ? tx(e.title) : `${tx(e.title)} · ${tx(e.need)}`}</button>)}</div>}
      <button type="button" className="primary-btn" onClick={onOpen} disabled={busy}><Egg size={19}/>{t(busy ? 'OCHILMOQDA...' : 'BUGUNGI TUXUMNI OCHISH')}</button>
    </div>}
  </section>
}
