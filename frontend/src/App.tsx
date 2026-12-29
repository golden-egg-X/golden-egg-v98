import { Leagues } from './Leagues'
import { invitedTo } from './invite'
import { Invite } from './FriendReward'
import { lazy, Suspense, useEffect, useRef, useState, type ComponentType, type ReactNode } from 'react'
import { Egg, Home, ListTodo, Users, Trophy, UserRound, Gift, Crown, ChevronRight, Sparkles, Vote } from 'lucide-react'
import { TapHome } from './TapHome'
import { Boundary } from './Boundary'
import Support from './Support'
import { GoldenReveal, type Reward } from './Reveal'
import { LANGS, applyLang, getLang, loadLang, saveLang, t, tx, type Lang } from './i18n'

// Screens other than Home are separate files: the app opens sooner, and they are fetched while the phone is idle.
const loaders = {
  soon: () => import('./Soon'),
  send: () => import('./Transfer'),
  broadcast: () => import('./Broadcast'),
  quests: () => import('./Quests').then(m => ({ default: m.Starfall })),
  airdrop: () => import('./Airdrop').then(m => ({ default: m.Airdrop })),
  rules: () => import('./Rules').then(m => ({ default: m.Rules })),
}
function later<P extends object>(load: () => Promise<{ default: ComponentType<P> }>) {
  const Screen = lazy(load) as unknown as ComponentType<P>
  return (props: P) => <Suspense fallback={<p className="muted">{t('Yuklanmoqda...')}</p>}><Screen {...props}/></Suspense>
}
const Transfer = later(loaders.send), Soon = later(loaders.soon), Broadcast = later(loaders.broadcast), Starfall = later(loaders.quests), Airdrop = later(loaders.airdrop), Rules = later(loaders.rules)

type Profile = { username: string; gold: number; xp: number; level: number; rank: string; invited: number; referrals: number; hidden: boolean; eggOpened: boolean; referralLink: string | null }
type TaskItem = { id: string; title: string; gold: number; xp: number; done: boolean; question?: string; options?: string[] }
type Achievement = { id: string; title: string; description: string; gold: number; xp: number; progress: number; goal: number; completed: boolean; claimed: boolean }
type ClanMember = { ref: number; role: 'owner' | 'member'; joined_at: string; name: string; is_you: boolean }
type Clan = { name: string; role: 'owner' | 'member'; max_members: number; member_count: number; mission: { progress: number; target: number }; invite_code: string | null; members: ClanMember[] }
type ClanEvent = { action: 'created' | 'joined' | 'left' | 'kicked'; created_at: string; actor: string; target: string | null }
type Funnel = { shares: number; registered: number; verified: number; active: number; criteria: { verified: string; active: string } }
type Row = { position: number; name: string; score: number; me: boolean; mine?: boolean; members?: number }
type EggInfo = { id: string; title: string; gold: number; xp: number; need: string; unlocked: boolean; items: { name: string; at: number; owned: boolean }[] }
type Board = 'league' | 'war' | 'referral' | 'clan'
type Campaign = { id: string; title: string; description: string; starts_at: string | null; ends_at: string | null; goal_count: number | null; participants: number; joined: boolean; my_status: string | null }
type AdminMetrics = { period_days: number; users: { total: number; new: number }; events: { event_name: string; count: number }[]; campaigns: { id: string; title: string; participants: number; qualified: number }[]; referral_funnel: { verified: number; retained_day3: number; retained_day7: number }; fraud_queue: { status: string; severity: string; count: number }[] }
type FraudFlag = { id: number; reason_code: string; severity: string; status: string; created_at: string }
type Proposal = { id: number; title: string; description: string; category: string; status: 'discussion' | 'voting' | 'closed'; author: string; created_at: string; voting_ends_at: string | null; is_open: number; votes_for: number; votes_against: number; votes_abstain: number; my_vote: 'for' | 'against' | 'abstain' | null }

declare global { interface Window { Telegram?: { WebApp?: { initData: string; ready(): void; expand(): void; openTelegramLink?(url: string): void; disableVerticalSwipes?(): void } } } }

// SQLite stores UTC as "YYYY-MM-DD HH:MM:SS"; without the T and Z phones read it wrongly.
const arr = <T,>(v: T[] | null | undefined): T[] => Array.isArray(v) ? v : []
const utc = (s: string) => new Date(s.includes('T') ? s : `${s.replace(' ', 'T')}Z`)

const API = import.meta.env.VITE_API_BASE ?? ''
// Boshlang‘ich token taqsimoti: reja, tasdiqlanmagan. Jami 500 000 000 (60 + 15 + 10 + 10 + 5 = 100%).
const TOKEN_TOTAL = 500_000_000
const TOKEN_PLAN: [string, number][] = [['Airdrop va o‘yinchilar', 300_000_000], ['Loyiha rivoji va ekotizim', 75_000_000], ['Likvidlik', 50_000_000], ['Jamoa', 50_000_000], ['Marketing va hamkorlik', 25_000_000]]

// Ulashish matni: kartochka chiqmasa ham xuddi kartochkadagidek chiqadi. Havolani Telegram o‘zi oxiriga qo‘shadi.
const SHARE_LINES: Record<string, [string[], string]> = {
  uz: [['⚔️ Davlatingiz uchun jang qiling', '🎮 O‘yin o‘ynab tanga yig‘ing', '👑 Reytingda yuqoriga chiqing'], 'Hoziroq qo‘shiling'],
  ru: [['⚔️ Сражайтесь за свою страну', '🎮 Играйте и копите монеты', '👑 Поднимайтесь в рейтинге'], 'Присоединяйтесь'],
  en: [['⚔️ Fight for your country', '🎮 Play games and collect coins', '👑 Climb the ranking'], 'Join now'],
}
// Plain text cannot be bold, so the title uses Unicode bold letters.
const boldTitle = (v: string) => v.replace(/[A-Z]/g, c => String.fromCodePoint(0x1D400 + c.charCodeAt(0) - 65))
const shareText = () => {
  const [lines, cta] = SHARE_LINES[getLang()] ?? SHARE_LINES.en
  return [`🥚🔥 ${boldTitle('GOLDEN EGG')}`, '', ...lines, '', `👇 ${cta}`].join('\n')
}

async function api<T>(path: string, body?: unknown): Promise<T> {
  const initData = window.Telegram?.WebApp?.initData
  // A stalled network must not leave the screen loading forever: abort after 15 s.
  const ctrl = new AbortController()
  const timeout = window.setTimeout(() => ctrl.abort(), 15000)
  try {
    const send = () => fetch(`${API}${path}`, {
      method: body === undefined ? 'GET' : 'POST',
      headers: initData ? { authorization: `tma ${initData}` } : {},
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: ctrl.signal,
      // Taps sent while the app is closing must still reach the server.
      keepalive: path === '/api/coins',
    })
    const res = await send().catch(async e => {
      if (body !== undefined || ctrl.signal.aborted) throw e
      await new Promise(done => window.setTimeout(done, 600))
      return send()
    }).catch(() => { throw new Error('Server bilan bog‘lanib bo‘lmadi.') })
    const data = await res.json().catch(() => null)
    if (!res.ok || data === null) throw new Error(data?.detail ?? 'API so‘rovini bajarib bo‘lmadi.')
    return data as T
  } finally {
    window.clearTimeout(timeout)
  }
}

// Some WebViews block storage; the game must still open.
if (invitedTo()) { try { sessionStorage.setItem('ge-lg-tab', '1') } catch { /* default tab */ } }
const read = (key: string) => { try { return localStorage.getItem(key) } catch { return null } }
const write = (key: string, value: string) => { try { localStorage.setItem(key, value) } catch { /* memory only */ } }
document.documentElement.dataset.realm = read('golden-egg-realm') || 'golden'
// Same UTC day as the server.
const utcDay = (at = Date.now()) => new Date(at).toISOString().slice(0, 10)
// Show the last known profile at once instead of a loading screen; the server answer replaces it.
const profileKey = () => `golden-egg-profile-${(window as any).Telegram?.WebApp?.initDataUnsafe?.user?.id ?? 'local'}`
const cachedProfile = (): Profile | null => {
  try {
    const c = JSON.parse(read(profileKey()) || 'null')
    if (typeof c?.profile?.gold !== 'number') return null
    return c.day === utcDay() ? c.profile : { ...c.profile, eggOpened: false }
  } catch { return null }
}

export default function App() {
  const [tab, setTab] = useState(() => invitedTo() ? 'ranking' : 'home')
  const [lang, setLang] = useState<Lang>(getLang)
  applyLang(lang)
  const wanted = useRef(lang)
  const pickLang = (next: Lang) => {
    wanted.current = next
    loadLang(next).then(() => { if (wanted.current === next) { saveLang(next); setLang(next) } })
      .catch(() => setMessage('Server bilan bog‘lanib bo‘lmadi.'))
  }
  const [profile, setProfile] = useState<Profile | null>(cachedProfile)
  useEffect(() => { if (profile) write(profileKey(), JSON.stringify({ day: utcDay(), profile })) }, [profile])
  useEffect(() => {
    const timer = window.setTimeout(() => { for (const load of Object.values(loaders)) load().catch(() => {}) }, 1500)
    return () => window.clearTimeout(timer)
  }, [])
  const [tasks, setTasks] = useState<TaskItem[]>([])
  const [eggs, setEggs] = useState<EggInfo[]>([])
  const [eggType, setEggType] = useState('bronze')
  const [board, setBoard] = useState<Board>('league')
  const [boards, setBoards] = useState<Partial<Record<Board, Row[]>>>({})
  const rows = boards[board] ?? null
  const [rowsTry, setRowsTry] = useState(0)
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [achievements, setAchievements] = useState<Achievement[] | null>(null)
  const [funnel, setFunnel] = useState<Funnel | null>(null)
  const [funnelFailed, setFunnelFailed] = useState(false)
  const [clan, setClan] = useState<Clan | null>(null)
  const [clanName, setClanName] = useState('')
  const [clanCode, setClanCode] = useState('')
  const [clanEvents, setClanEvents] = useState<ClanEvent[]>([])
  const [adminMetrics, setAdminMetrics] = useState<AdminMetrics | null>(null)
  const [fraudFlags, setFraudFlags] = useState<FraudFlag[]>([])
  const [adminPeriod, setAdminPeriod] = useState<7 | 30 | 90>(7)
  const [adminAccess, setAdminAccess] = useState<'checking' | 'allowed' | 'denied'>('checking')
  const [proposals, setProposals] = useState<Proposal[]>([])
  const [proposalTitle, setProposalTitle] = useState('')
  const [proposalDescription, setProposalDescription] = useState('')
  const [proposalCategory, setProposalCategory] = useState('community')
  // Echo Hunt: the server decides whether today's signal is found and what its fragment says.
  const [echo, setEcho] = useState<{ found: boolean; lore: string | null }>({ found: false, lore: null })
  useEffect(() => { api<{ found: boolean; lore: string | null }>('/api/echo').then(setEcho).catch(() => {}) }, [])
  // Resolves true when today's signal is known; the Home screen opens its lore sheet then.
  const findEcho = async (): Promise<boolean> => {
    if (echo.found) return true
    try {
      const r = await api<{ found: boolean; lore: string }>('/api/echo/find', {})
      setEcho({ found: true, lore: r.lore })
      return true
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Xatolik yuz berdi.')
      return false
    }
  }
  const [selectedRealm, setSelectedRealm] = useState('golden')
  // Egg-opening reveal: the card shows only the reward the server returned.
  const [reveal, setReveal] = useState<{ reward: Reward | null } | null>(null)

  const [motion, setMotion] = useState(() => read('golden-egg-motion') ?? (read('golden-egg-calm') === '1' ? 'off' : ((navigator as any).deviceMemory ?? 8) <= 4 || (navigator.hardwareConcurrency || 8) <= 4 ? 'low' : 'full'))
  const [haptic, setHaptic] = useState(() => read('golden-egg-haptic') === '1')
  const [hiddenPage, setHiddenPage] = useState(false)
  const [tasksReady, setTasksReady] = useState(false)
  const [proposalsReady, setProposalsReady] = useState(false)
  useEffect(() => {
    const sync = () => setHiddenPage(document.hidden)
    document.addEventListener('visibilitychange', sync)
    return () => document.removeEventListener('visibilitychange', sync)
  }, [])
  // In the background no animation runs: saves CPU and battery in Telegram.
  useEffect(() => { document.documentElement.classList.toggle('page-hidden', hiddenPage) }, [hiddenPage])
  // Back from Telegram (e.g. after joining a channel): refresh the open list without reopening the page.
  const wasHidden = useRef(false)
  useEffect(() => {
    if (hiddenPage) { wasHidden.current = true; return }
    if (!wasHidden.current) return
    wasHidden.current = false
    if (tab === 'tasks' || tab === 'friends') void load()
    if (tab === 'ranking') setRowsTry(n => n + 1)
  }, [hiddenPage])
  const [taskView, setTaskView] = useState<'daily' | 'ach' | 'col'>('daily')
  const [friendView, setFriendView] = useState<'invite' | 'clan'>('invite')
  const [rulesOpen, setRulesOpen] = useState(false)
  useEffect(() => {
    if (!message) return
    const timer = window.setTimeout(() => setMessage(''), 3000)
    return () => window.clearTimeout(timer)
  }, [message])
  // Every tab opens at its top; the home screen cannot scroll at all.
  useEffect(() => {
    window.scrollTo(0, 0)
    document.documentElement.classList.toggle('locked', tab === 'home')
  }, [tab])
  const fail = (e: unknown) => setError(e instanceof Error ? e.message : 'Xatolik yuz berdi.')

  const loadSeq = useRef(0)
  async function load() {
    const seq = ++loadSeq.current
    setError('')
    try {
      const me = api<Profile>('/api/me').then(setProfile)
      if (tab === 'home') await Promise.all([me, api<EggInfo[]>('/api/eggs').then(setEggs)])
      else await me
      // Independent blocks load side by side; one slow request must not delay the others.
      if (tab === 'friends') await Promise.all([
        api<Campaign[]>('/api/campaigns').then(active => {
          setCampaigns(arr(active))
          if (arr(active).length) api('/api/events', { event: 'campaign_viewed', source: 'friends' }).catch(() => {})
        }),
        loadFunnel(),
        api<{ clan: Clan | null }>('/api/clan').then(r => showClan(r.clan)),
      ])
      if (tab === 'dao') {
        setProposals(arr((await api<{ proposals: Proposal[] }>('/api/governance/proposals')).proposals))
        setProposalsReady(true)
      }
      if (tab === 'tasks') await Promise.all([
        api<TaskItem[]>('/api/tasks').then(list => { setTasks(arr(list)); setTasksReady(true) }),
        api<Achievement[]>('/api/achievements').then(setAchievements),
        api<EggInfo[]>('/api/eggs').then(setEggs),
      ])
    } catch (e) { if (seq === loadSeq.current) fail(e) }
  }
  // A funnel failure stays inside its own block so sharing keeps working.
  async function loadFunnel() {
    setFunnelFailed(false)
    try { setFunnel(await api<Funnel>('/api/referrals/funnel')) } catch { setFunnelFailed(true) }
  }
  // Count the share first, then refresh, so the new number is included.
  async function recordShare(source: 'copy' | 'share') {
    await api('/api/events', { event: 'referral_link_shared', source }).catch(() => {})
    await loadFunnel()
  }
  useEffect(() => {
    const tg = window.Telegram?.WebApp
    tg?.ready(); tg?.expand()
    // Full screen, locked to the game. Each call is optional: old Telegram versions throw or lack it.
    const x = tg as any
    for (const run of [() => x?.isVersionAtLeast?.('8.0') && /android|ios/.test(x.platform) && x.requestFullscreen(),
      () => x?.enableClosingConfirmation(), () => x?.setHeaderColor('#070910'),
      () => x?.setBackgroundColor('#070910'), () => x?.setBottomBarColor?.('#070910')]) { try { run() } catch { /* unsupported */ } }
    // Fast tapping must not swipe the Mini App closed (older Telegram versions lack this).
    try { tg?.disableVerticalSwipes?.() } catch { /* unsupported */ }
    // Once per day per device: enough for statistics, and it spares D1 writes.
    if (read('golden-egg-opened') !== utcDay()) {
      api('/api/events', { event: 'app_open', source: 'mini_app' }).then(() => write('golden-egg-opened', utcDay())).catch(() => {})
    }
  }, [])
  useEffect(() => { load() }, [tab])
  // The app can stay open past 00:00 UTC: start the new day clean. React skips the render while the day is unchanged.
  const [day, setDay] = useState(() => utcDay())
  useEffect(() => {
    const timer = window.setInterval(() => setDay(utcDay()), 15000)
    return () => window.clearInterval(timer)
  }, [])
  const [shownDay, setShownDay] = useState(day)
  useEffect(() => {
    if (day === shownDay) return
    setShownDay(day)
    setProfile(p => p && { ...p, eggOpened: false })
    load()
  }, [day, shownDay])
  useEffect(() => {
    if (tab !== 'profile' || adminAccess === 'denied') return
    let stale = false, allowed = false
    api<AdminMetrics>(`/api/admin/metrics?days=${adminPeriod}`).then(async data => {
      if (stale) return
      allowed = true; setAdminMetrics(data); setAdminAccess('allowed')
      const gov = await api<{ proposals: Proposal[] }>('/api/governance/proposals')
      if (!stale) setProposals(arr(gov.proposals))
      const flags = await api<FraudFlag[]>('/api/admin/fraud')
      if (!stale) setFraudFlags(arr(flags))
    }).catch(e => {
      if (stale) return
      // A later request failing must not hide a panel the server already allowed.
      if (allowed) fail(e); else setAdminAccess('denied')
    })
    return () => { stale = true }
  }, [tab, adminPeriod])
  useEffect(() => {
    if (tab !== 'ranking') return
    let stale = false
    setError('')
    if (board !== 'league' && board !== 'war') api<Row[]>(board === 'clan' ? '/api/clan/leaderboard' : `/api/leaderboard?type=${board}`).then(r => { if (!stale) setBoards(all => ({ ...all, [board]: arr(r) })) }).catch(e => { if (!stale) fail(e) })
    return () => { stale = true }
  }, [tab, board, rowsTry])

  // A state flag updates too late for two quick taps; the ref blocks the second request at once.
  const acting = useRef(false)
  const ask = (text: string, yes: () => void) => {
    const tg = window.Telegram?.WebApp as any
    if (tg?.initData && tg.isVersionAtLeast?.('6.2')) tg.showConfirm(text, (ok: boolean) => { if (ok) yes() })
    else if (window.confirm(text)) yes()
  }
  async function act(work: () => Promise<void>) {
    if (acting.current) return
    acting.current = true
    setBusy(true); setError('')
    try { await work() } catch (e) { fail(e) } finally { acting.current = false; setBusy(false) }
  }
  const openEgg = () => act(async () => {
    setReveal({ reward: null })
    let data: { reward: Reward; profile: Profile }
    try { data = await api<{ reward: Reward; profile: Profile }>('/api/game/open-egg', { type: eggType }) }
    catch (e) { setReveal(null); throw e }
    setProfile(data.profile)
    setMessage(`Tuxum ochildi: +${data.reward.gold} GOLD va +${data.reward.xp} XP. 10 daqiqalik TAP rejimi boshlandi!`)
    setReveal({ reward: data.reward })
    setEggs(arr(await api<EggInfo[]>('/api/eggs')))
  })
  const claim = (id: string, answer?: number) => act(async () => {
    await api('/api/tasks/claim', { id, answer })
    await load()
  })
  const shareWords = ({ uz: ['Ulashish', 'Yangi yutuq', 'Sen ham urinib ko‘r!'], ru: ['Поделиться', 'Новое достижение', 'Попробуй и ты!'] } as Record<string, string[]>)[getLang()] ?? ['Share', 'New achievement', 'Can you do it too?']
  const shareAchievement = (title: string) => {
    const url = profile?.referralLink, tg = window.Telegram?.WebApp
    if (!url || !tg?.openTelegramLink) { void shareLink(); return }
    tg.openTelegramLink(`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(`GOLDEN EGG. ${shareWords[1]}: ${title}. ${shareWords[2]}`)}`)
    void recordShare('share')
  }
  const claimAchievement = (id: string) => act(async () => {
    const data = await api<{ achievements: Achievement[] }>('/api/achievements/claim', { id })
    setAchievements(data.achievements)
    setProfile(await api<Profile>('/api/me'))
  })
  const togglePrivacy = () => act(async () => {
    setProfile(await api<Profile>('/api/settings', { hidden: !profile?.hidden }))
  })
  const joinCampaign = (id: string) => act(async () => {
    await api('/api/campaigns/join', { id })
    setCampaigns(arr(await api<Campaign[]>('/api/campaigns')))
    setMessage('Kampaniyaga muvaffaqiyatli qo‘shildingiz.')
  })
  // Clan actions: every change is validated on the server; the response carries the fresh clan view.
  async function showClan(next: Clan | null) {
    setClan(next)
    setClanEvents(next?.role === 'owner' ? arr((await api<{ events: ClanEvent[] }>('/api/clan/audit')).events) : [])
  }
  const createClanAction = () => act(async () => {
    await showClan((await api<{ clan: Clan }>('/api/clan/create', { name: clanName })).clan)
    setClanName(''); setMessage('Klan yaratildi.')
  })
  const joinClanAction = () => act(async () => {
    await showClan((await api<{ clan: Clan }>('/api/clan/join', { code: clanCode })).clan)
    setClanCode(''); setMessage('Klanga qo‘shildingiz.')
  })
  const leaveClanAction = () => act(async () => {
    await showClan((await api<{ clan: null }>('/api/clan/leave', {})).clan)
    setMessage('Klandan chiqdingiz.')
  })
  const kickClanMember = (ref: number) => act(async () => {
    await showClan((await api<{ clan: Clan }>('/api/clan/kick', { ref })).clan)
    setMessage('A’zo klandan chiqarildi.')
  })
  // Runs the conservative server rules; creates review flags only, never punishes accounts.
  const moderateProposal = (proposal_id: number, action: 'open' | 'close') => act(async () => {
    await api(`/api/admin/governance/${action}`, { proposal_id })
    setProposals(arr((await api<{ proposals: Proposal[] }>('/api/governance/proposals')).proposals))
    setMessage(action === 'open' ? 'Ovoz berish 7 kunga ochildi.' : 'Ovoz berish yopildi.')
  })
  const scanFraud = () => act(async () => {
    const result = await api<{ created: number }>('/api/admin/fraud/scan', {})
    setFraudFlags(arr(await api<FraudFlag[]>('/api/admin/fraud')))
    setMessage(result.created ? `${result.created} ta yangi tekshiruv belgisi qo‘shildi.` : 'Yangi signal topilmadi.')
  })
  const updateFraud = (id: number, status: 'reviewing' | 'resolved' | 'dismissed') => act(async () => {
    await api('/api/admin/fraud/update', { id, status })
    setFraudFlags(arr(await api<FraudFlag[]>('/api/admin/fraud')))
    setAdminMetrics(await api<AdminMetrics>(`/api/admin/metrics?days=${adminPeriod}`))
    setMessage(`Fraud #${id}: ${status}`)
  })
  const copyLink = () => act(async () => {
    if (!profile?.referralLink) throw new Error('Referal havolasi hali sozlanmagan.')
    // Some WebViews refuse the clipboard: show the link so it can be copied by hand.
    try { await navigator.clipboard.writeText(profile!.referralLink!) }
    catch { throw new Error(`Nusxalab bo‘lmadi. Havolani qo‘lda belgilang: ${profile!.referralLink}`) }
    setMessage('Havola nusxalandi.')
    await recordShare('copy')
  })
  const shareLink = () => act(async () => {
    const url = profile?.referralLink
    if (!url) throw new Error('Referal havolasi hali sozlanmagan.')
    const telegram = window.Telegram?.WebApp
    const tg = telegram as any
    if (tg?.initData && tg.isVersionAtLeast?.('8.0') && tg.shareMessage) {
      // The picture card; on any failure fall back to the text link below.
      const card = await api<{ id?: string }>('/api/share/prepare', { lang: getLang() }).catch(() => null)
      if (card?.id) { tg.shareMessage(card.id, (ok: boolean) => { if (ok) void recordShare('share') }); return }
    }
    if (telegram?.initData && telegram.openTelegramLink) {
      // Telegram's own share sheet; navigator.share is often missing inside the app.
      telegram.openTelegramLink(`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(shareText())}`)
    } else if (navigator.share) {
      try { await navigator.share({ title: 'GOLDEN EGG', text: shareText(), url }) }
      catch (e) { if (e instanceof Error && e.name === 'AbortError') return; throw e }
      setMessage('Taklif havolasi ulashildi.')
    } else {
      await navigator.clipboard.writeText(url)
      setMessage('Havola nusxalandi.')
    }
    await recordShare('share')
  })

  const submitProposal = () => act(async () => {
    await api('/api/governance/proposals', { title: proposalTitle, description: proposalDescription, category: proposalCategory })
    setProposalTitle(''); setProposalDescription('')
    setProposals(arr((await api<{ proposals: Proposal[] }>('/api/governance/proposals')).proposals))
    setMessage('Taklif muhokamaga yuborildi.')
  })
  const castVote = (proposal_id: number, choice: 'for' | 'against' | 'abstain') => act(async () => {
    await api('/api/governance/vote', { proposal_id, choice })
    setProposals(arr((await api<{ proposals: Proposal[] }>('/api/governance/proposals')).proposals))
    setMessage('Ovozingiz qayd etildi.')
  })

  const nav = [
    {id:'home',label:'Asosiy',icon:Home},
    {id:'ranking',label:'Reyting',icon:Trophy},
    {id:'profile',label:'Profil',icon:UserRound},
    {id:'omad',label:'O‘yinlar',icon:Sparkles},
    {id:'friends',label:'Do‘stlar',icon:Users},
    {id:'tasks',label:'Vazifalar',icon:ListTodo},
  ]
  const active = tab === 'dao' ? 'profile' : tab
  const picker = <label className="lang-picker">
    <span aria-hidden="true">{lang.toUpperCase()}</span>
    <select aria-label="Language" value={lang} onChange={e => pickLang(e.target.value as Lang)}>{LANGS.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select>
  </label>
  if (!profile) return <div className="app-shell"><div className="lang-corner">{picker}</div><div className="page"><h1>GOLDEN EGG</h1><p className="muted">{error ? tx(error) : t('Yuklanmoqda...')}</p>{error && <button className="primary-btn" onClick={load}>{t('QAYTA URINISH')}</button>}</div></div>
  return <div className={`app-shell motion-${motion}${hiddenPage ? ' paused' : ''}${tab === 'home' ? ' page-home' : ''}`}>
    {tab !== 'home' && <header className="topbar">
      <div className="brand-mark"><Egg size={23}/></div>
      <div><div className="brand">GOLDEN EGG</div><div className="powered">POWERED BY XKM</div></div>
      <div className="top-spacer"/>
      <span className="wallet-chip">{profile.gold.toLocaleString('en-US')}</span>
      {picker}
    </header>}

    {message && <div className="toast" role="status">{tx(message)}</div>}
    <main>
      <Boundary key={tab}>
      {error && <div className="notice error" role="alert">{tx(error)} <button type="button" className="chip" disabled={busy} onClick={() => { setRowsTry(n => n + 1); load() }}>{t('Qayta urinish')}</button></div>}
      {tab === 'home' && <TapHome key={day} day={day} opened={profile.eggOpened} busy={busy} haptic={haptic} eggs={eggs} eggType={eggType} onType={setEggType} onOpen={openEgg} echo={echo} onEcho={findEcho} onRank={() => setTab('ranking')} onWar={() => { try { sessionStorage.setItem('ge-lg-tab', '1') } catch { /* default tab */ } setBoard('war'); setTab('ranking') }} coins={body => api('/api/coins', body)}/>}
      {tab === 'omad' && <Page title={t('O‘yinlar')} subtitle={t('O‘yin markazi')}>
        <Soon play={body => api('/api/coins/game', body)}/>
      </Page>}

      {tab === 'tasks' && <Page title={t('Vazifalar')} subtitle={t('Obuna, do‘stlar, davlat va klan vazifalari. Mukofotni server tasdiqlaydi.')}>
        <div className="section-heading"><h2>{t('Vazifalar')}</h2><span>{tasks.filter(task=>task.done).length}/{tasks.length}</span></div>
        {!tasksReady && !error && <p className="muted">{t('Yuklanmoqda...')}</p>}
        {tasksReady && tasks.length === 0 && <div className="notice">{t('Hozircha yangi vazifa yo‘q.')}</div>}
        {tasks.map(task => <div className="task-row" key={task.id}>
          <div className="task-icon"><Gift/></div>
          <div className="task-copy"><b>{tx(task.title)}</b><small>{[task.gold && `+${task.gold} GOLD`, task.xp && `+${task.xp} XP`].filter(Boolean).join(' • ')}</small></div>
          {task.done ? <span className="done">{t('Bajarildi')}</span> : <button className="chip" disabled={busy} onClick={() => claim(task.id)}>{t('Tekshirish')}</button>}
        </div>)}
      </Page>}

      {tab === 'friends' && <Page title={t('Do‘stlarni taklif qiling')} subtitle={t('Havolani yuboring, do‘stingiz o‘ynasin, mukofot oling.')}>
        <Segments value={friendView} onPick={setFriendView} items={[['invite','Taklif'],['clan','Klan']]}/>
        {friendView === 'invite' && <>
        <Invite verified={profile.referrals} joined={profile.invited} link={profile.referralLink} busy={busy} onShare={shareLink} onCopy={copyLink}/>
        <div className="section-heading"><h2>{t('Faol kampaniyalar')}</h2><span>{t('{0} ta', campaigns.length)}</span></div>
        {campaigns.length === 0 ? <div className="notice">{t('Hozircha faol kampaniya yo‘q.')}</div> : <div className="campaign-list">{campaigns.map(c=><article className="campaign-card" key={c.id}><div className="campaign-kicker">{t('HAMJAMIYAT KAMPANIYASI')}</div><h3>{c.title}</h3><p>{c.description || t('Hamjamiyat kampaniyasida ishtirok eting.')}</p><div className="campaign-meta"><span>{t('{0} ishtirokchi', c.participants)}</span>{c.goal_count !== null && <span>{t('Maqsad: {0}', c.goal_count)}</span>}</div><button className="chip active" disabled={busy || c.joined} onClick={()=>joinCampaign(c.id)}>{t(c.joined ? 'QO‘SHILGANSIZ' : 'ISHTIROK ETISH')}</button></article>)}</div>}
        <details className="more"><summary>{t('Batafsil')}</summary>
        {funnelFailed ? <div className="notice error" role="alert">{t('Statistikani yuklab bo‘lmadi.')} <button className="chip" onClick={loadFunnel}>{t('Qayta urinish')}</button></div>
          : !funnel ? <p className="muted">{t('Yuklanmoqda...')}</p>
          : <>
            <div className="stat-grid"><Stat label={t('ULASHISHLAR')} value={funnel.shares.toString()}/><Stat label={t('RO‘YXATDAN O‘TGAN')} value={funnel.registered.toString()}/><Stat label={t('TASDIQLANGAN')} value={funnel.verified.toString()}/><Stat label={t('FAOL')} value={funnel.active.toString()}/></div>
            <p className="small-note">{t('Ulashishlar — ulashish amallari soni, havolani bosgan odamlar soni emas. Tasdiqlangan: {0}. Faol: {1}. Bu ko‘rsatkichlar har bir hisob alohida odam ekanini isbotlamaydi.', tx(funnel.criteria.verified), tx(funnel.criteria.active))}</p>
          </>}
        <div className="tier-list">{[['Bronze','0–4'],['Silver','5–9'],['Gold','10–24'],['Platinum','25–49'],['Diamond','50–99'],['Master','100–249'],['Legend','250–499'],['Ambassador','500+']].map(x=><div className="tier" key={x[0]}><span>{x[0]}</span><b>{t('{0} taklif', x[1])}</b></div>)}</div>
        </details>
        </>}
        {friendView === 'clan' && <>
        <div className="section-heading"><h2>{t('Klan')}</h2></div>
        {!clan ? <div className="clan-create">
          <p className="muted">{t('Klanga qo‘shiling yoki o‘zingiz klan yarating (3–24 belgi).')}</p>
          <div className="chips">
            <input aria-label={t('Klan nomi')} value={clanName} maxLength={24} onChange={e=>setClanName(e.target.value)} placeholder={t('Klan nomi')}/>
            <button className="chip" disabled={busy || clanName.trim().length < 3} onClick={createClanAction}>{t('Yaratish')}</button>
          </div>
          <div className="chips">
            <input aria-label={t('Taklif kodi')} value={clanCode} maxLength={8} onChange={e=>setClanCode(e.target.value.toUpperCase())} placeholder={t('Taklif kodi')}/>
            <button className="chip" disabled={busy || clanCode.length !== 8} onClick={joinClanAction}>{t('Qo‘shilish')}</button>
          </div>
        </div>
        : <div className="clan-card">
          <div className="admin-row"><b>{clan.name}</b><small>{clan.member_count}/{clan.max_members}</small></div>
          <p className="small-note">{t('Haftalik jamoa missiyasi: {0}/{1} tuxum', Math.min(clan.mission.progress, clan.mission.target), clan.mission.target)}{clan.mission.progress >= clan.mission.target ? t(' — bajarildi!') : ''}</p>
          <progress aria-label={t('Jamoa missiyasi')} value={Math.min(clan.mission.progress, clan.mission.target)} max={clan.mission.target}/>
          {clan.role === 'owner' && clan.invite_code && <p className="small-note">{t('Taklif kodi:')} <b>{clan.invite_code}</b></p>}
          {clan.members.map(m=><div className="admin-row" key={m.ref}><span>{m.name}{m.is_you ? t(' (siz)') : ''}<small>{t(m.role === 'owner' ? 'Egasi' : 'A’zo')}</small></span>
            {clan.role === 'owner' && !m.is_you && m.role !== 'owner' && <button className="chip" disabled={busy} onClick={()=>{ ask(t('Chiqarish') + '?', () => void kickClanMember(m.ref)) }}>{t('Chiqarish')}</button>}</div>)}
          <div className="chips"><button className="chip" disabled={busy} onClick={()=>{ ask(t('Klandan chiqish') + '?', () => void leaveClanAction()) }}>{t('Klandan chiqish')}</button></div>
          {clan.role === 'owner' && <>
            <h3 className="admin-subtitle">{t('Klan jurnali')}</h3>
            {clanEvents.length ? clanEvents.slice(0, 10).map((e, i)=><div className="admin-row" key={i}><span>{t(({created:'Klan yaratildi.',joined:'Qo‘shildi',left:'Chiqdi',kicked:'Chiqarildi'} as const)[e.action]).replace(/\.$/, '')}{e.target ? `: ${e.target}` : ''}<small>{utc(e.created_at).toLocaleString(lang)}</small></span></div>)
              : <p className="muted">{t('Hozircha yozuv yo‘q.')}</p>}
          </>}
          {clan.role === 'owner' && clan.member_count > 1 && <p className="small-note">{t('Klandan chiqishdan oldin barcha a’zolarni chiqarib yuboring.')}</p>}
        </div>}
        <Starfall clan={clan?.name}/>
        </>}
      </Page>}

      {tab === 'ranking' && <Page title={t('Reyting')} subtitle={t('Serverda qayd etilgan haqiqiy natijalar.')}>
        <div className="chips">{([['league','Ligalar'],['war','Davlatlar jangi'],['clan','Klan jangi'],['referral','Referal']] as const).map(([id, label]) => <button key={id} className={board === id ? 'chip active' : 'chip'} onClick={() => setBoard(id)}>{t(label)}</button>)}</div>
        {(board === 'league' || board === 'war') && <Leagues key={board} view={board === 'war' ? 'war' : 'league'} load={q => api(`/api/coins/league${q}`)} join={code => api('/api/coins', { taps: 0, action: `country:${code}` })} create={name => api<{ status: string }>('/api/countries', { name })} share={(text, link) => {
          const url = link ?? profile.referralLink
          if (url) window.Telegram?.WebApp?.openTelegramLink?.(`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`)
          else setTab('friends')
        }}/>}
        {board !== 'league' && board !== 'war' && (rows === null ? <p className="muted">{t(error ? 'Reytingni yuklab bo‘lmadi. Boshqa bo‘limni tanlab qayta urinib ko‘ring.' : 'Yuklanmoqda...')}</p> : rows.length === 0 ? <p className="muted">{t('Hali natija yo‘q.')}</p> :
          rows.map(r => <div className={r.me || r.mine ? 'rank-row me' : 'rank-row'} key={r.position}><em className={`rk r${r.position}`}>{r.position}</em><b>{r.name}</b><small>{r.score} {board === 'referral' ? t('taklif') : 'XP'}{board === 'clan' ? ` • ${r.members} ${t('a’zo')}` : ''}</small></div>))}
      </Page>}

      {tab === 'dao' && <Page title="Golden Governance" subtitle={t('Hamjamiyat takliflari va maslahat ovozlari.')}>
        <div className="notice"><Vote size={17}/> {t('Hozircha bu Telegram hisobiga asoslangan maslahat ovozidir. XKM token ovozi, treasury boshqaruvi yoki avtomatik ijro mavjud emas.')}</div>
        <div className="admin-panel">
          <h2>{t('Yangi taklif yuborish')}</h2>
          <input aria-label={t('Taklif sarlavhasi')} value={proposalTitle} maxLength={100} onChange={e=>setProposalTitle(e.target.value)} placeholder={t('Taklif sarlavhasi (8–100 belgi)')}/>
          <textarea aria-label={t('Taklif tafsiloti')} value={proposalDescription} maxLength={2000} onChange={e=>setProposalDescription(e.target.value)} placeholder={t('Muammo, taklif va kutilayotgan foyda (30–2000 belgi)')} rows={4}/>
          <select aria-label={t('Taklif bo‘limi')} value={proposalCategory} onChange={e=>setProposalCategory(e.target.value)}>
            <option value="community">{t('Hamjamiyat')}</option><option value="product">{t('Mahsulot')}</option><option value="ecosystem">{t('Ekotizim')}</option><option value="treasury_policy">{t('Treasury siyosati')}</option>
          </select>
          <button className="primary-btn" disabled={busy || proposalTitle.trim().length < 8 || proposalDescription.trim().length < 30} onClick={submitProposal}>{t('TAKLIF YUBORISH')}</button>
          <p className="small-note">{t('Har bir hisob 24 soatda bitta taklif yuborishi mumkin. Taklif avval muhokamaga tushadi; ovoz berishni moderator ochadi.')}</p>
        </div>
        <div className="section-heading"><h2>{t('Hamjamiyat takliflari')}</h2><span>{t('{0} ta', proposals.length)}</span></div>
        {!proposalsReady ? <p className="muted">{t(error ? 'Takliflarni yuklab bo‘lmadi.' : 'Yuklanmoqda...')}</p> : proposals.length === 0 ? <p className="muted">{t('Hozircha taklif yo‘q. Birinchi taklifni siz yuboring.')}</p> : proposals.map(p=><article className="campaign-card" key={p.id}>
          <div className="campaign-kicker">{t(categoryName(p.category)).toLocaleUpperCase(lang)} · {t(p.is_open ? 'OVOZ BERISH OCHIQ' : p.status === 'voting' ? 'MUDDATI TUGAGAN' : p.status === 'closed' ? 'YOPILGAN' : 'MUHOKAMADA')}</div>
          <h3>{p.title}</h3><p>{p.description}</p><small className="muted">{t('Muallif:')} {p.author} · {utc(p.created_at).toLocaleDateString(lang)}</small>
          <div className="stat-grid"><Stat label={t('YOQLAYDI')} value={String(p.votes_for)}/><Stat label={t('QARSHI')} value={String(p.votes_against)}/><Stat label={t('BETARAF')} value={String(p.votes_abstain)}/></div>
          {!!p.is_open && <div className="chips">{([['for','Yoqlayman'],['against','Qarshiman'],['abstain','Betaraf']] as const).map(([choice,label])=><button key={choice} className={p.my_vote===choice?'chip active':'chip'} disabled={busy || !!p.my_vote} onClick={()=>castVote(p.id,choice)}>{t(p.my_vote===choice?'OVOZ BERDINGIZ':label)}</button>)}</div>}
          {p.status === 'discussion' && <p className="small-note">{t('Muhokama bosqichi. Ovoz berish moderator ko‘rib chiqqach ochiladi.')}</p>}
        </article>)}
      </Page>}

      {tab === 'profile' && rulesOpen && <Rules onBack={() => setRulesOpen(false)} />}
      {tab === 'profile' && !rulesOpen && <Page title={t('Profil')} subtitle={t('O‘yinchi hisobingiz va sozlamalar.')}>
        <Support lang={lang} send={text => api('/api/support', { text })}/>
        <button type="button" className="primary-btn" onClick={() => setRulesOpen(true)}>{t('Qoidalar')}</button>
        <Transfer send={body => api('/api/coins/send', body)}/>
        <section className="balance-strip">
          <div><span>{t('GOLD BALANS')}</span><strong>{profile.gold.toLocaleString('en-US')}</strong></div>
          <div className="strip-divider"/>
          <div><span>{t('TAJRIBA')}</span><strong>{profile.xp.toLocaleString('en-US')} <small>XP</small></strong></div>
          <div className="strip-divider"/>
          <div><span>{t('DO‘STLAR')}</span><strong>{profile.referrals}</strong></div>
        </section>
        <div className="profile-card"><div className="avatar">◇</div><div><h3>{profile.username}</h3><p>{t('Daraja')}: {profile.level}</p></div></div>
        <Airdrop friends={profile.referrals} check={chat => api('/api/coins/join', { chat })} chest={tier => api('/api/coins/chest', { tier })} war={() => api('/api/coins/war')} onChanged={async () => { setProfile(await api<Profile>('/api/me')) }} onInvite={() => setTab('friends')} onShare={text => {
          const url = profile.referralLink
          if (url) window.Telegram?.WebApp?.openTelegramLink?.(`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`)
          else setTab('friends')
        }}/>
        <section className="admin-panel token-plan">
          <div className="admin-heading"><div><h2>{t('Token taqsimoti — boshlang‘ich reja')}</h2></div><span className="admin-lock">{TOKEN_TOTAL.toLocaleString('en-US')} XKM</span></div>
          <p className="small-note">{t('Belgilangan umumiy miqdor')}</p>
          {TOKEN_PLAN.map(([name, amount]) => { const pct = Math.round(amount / TOKEN_TOTAL * 100); return <div key={name}>
            <div className="admin-row"><span>{t(name)}<small>{pct}%</small></span><b>{amount.toLocaleString('en-US')}</b></div>
            <progress aria-label={t(name)} value={pct} max={100}/>
          </div> })}
          <p className="small-note">{t('Bu boshlang‘ich reja: token hali chiqarilmagan, taqsimot tasdiqlanmagan va o‘zgarishi mumkin. Bu mukofot, daromad yoki miqdor kafolati emas.')}</p>
        </section>
        <div className="tg-list">{([['dao',Vote,'DAO']] as const).map(([id, Icon, label]) => <button type="button" key={id} onClick={() => setTab(id)}><Icon size={20}/><b>{t(label)}</b><ChevronRight size={18}/></button>)}</div>
        <div className="notice"><span>{t('Animatsiya')}</span><div className="chips">{([['full','To‘liq'],['low','Kam'],['off','O‘chiq']] as const).map(([id, label]) => <button type="button" key={id} className={motion === id ? 'chip active' : 'chip'} aria-pressed={motion === id} onClick={() => { setMotion(id); write('golden-egg-motion', id) }}>{t(label)}</button>)}</div></div>
        <label className="notice"><input type="checkbox" checked={haptic} onChange={e => { setHaptic(e.target.checked); write('golden-egg-haptic', e.target.checked ? '1' : '0') }}/> {t('TAP paytida vibratsiya')}</label>
        <label className="notice"><input type="checkbox" checked={profile.hidden} disabled={busy} onChange={togglePrivacy}/> {t('Meni reytingda ko‘rsatma')}</label>
        <div className="notice"><Crown size={17}/> {t('TON hamyoni va XKM Jetton keyingi bosqichda, kontrakt tekshirilgach qo‘shiladi.')}</div>
        {adminAccess === 'allowed' && <Broadcast api={(path, body) => api(path, body)}/>}
        {adminAccess === 'allowed' && <section className="admin-panel">
          <div className="admin-heading"><div><span className="admin-kicker">OPERATOR AREA</span><h2>{t('Admin boshqaruvi')}</h2></div><span className="admin-lock">SERVER VERIFIED</span></div>
          <div className="chips">{([7,30,90] as const).map(d => <button key={d} className={adminPeriod===d?'chip active':'chip'} onClick={()=>setAdminPeriod(d)}>{t('{0} kun', d)}</button>)}</div>
          {adminMetrics ? <>
            <div className="stat-grid"><Stat label={t('JAMI FOYDALANUVCHI')} value={adminMetrics.users.total.toLocaleString()}/><Stat label={t('YANGI FOYDALANUVCHI')} value={adminMetrics.users.new.toLocaleString()}/><Stat label={t('TASDIQLANGAN REFERAL')} value={adminMetrics.referral_funnel.verified.toLocaleString()}/><Stat label={t('7 KUNLIK QAYTISH')} value={adminMetrics.referral_funnel.retained_day7.toLocaleString()}/></div>
            <h3 className="admin-subtitle">{t('Faoliyat hodisalari')}</h3>
            {adminMetrics.events.length ? adminMetrics.events.map(e=><div className="admin-row" key={e.event_name}><span>{e.event_name}</span><b>{e.count}</b></div>) : <p className="muted">{t('Bu davrda hodisa yo‘q.')}</p>}
            <h3 className="admin-subtitle">{t('Kampaniyalar')}</h3>
            {adminMetrics.campaigns.map(c=><div className="admin-row" key={c.id}><span>{c.title}<small>{t('{0} malakali', c.qualified)}</small></span><b>{c.participants}</b></div>)}
          </> : <p className="muted">{t('Statistika yuklanmoqda...')}</p>}
          <h3 className="admin-subtitle">{t('Governance moderatsiyasi')}</h3>
          {proposals.filter(p=>p.status==='discussion' || p.status==='voting').length ? proposals.filter(p=>p.status==='discussion' || p.status==='voting').map(p=><div className="fraud-card" key={`gov-${p.id}`}><div className="admin-row"><b>#{p.id} · {p.title}</b><span>{p.status}</span></div><small>{p.author} · {p.category}</small><div className="chips">{p.status==='discussion' ? <button className="chip" disabled={busy} onClick={()=>moderateProposal(p.id,'open')}>{t('7 kunlik ovozni ochish')}</button> : <button className="chip" disabled={busy} onClick={()=>moderateProposal(p.id,'close')}>{t('Ovozni yopish')}</button>}</div></div>) : <p className="muted">{t('Ko‘rib chiqiladigan taklif yo‘q.')}</p>}
          <h3 className="admin-subtitle">{t('Fraud tekshiruv navbati')}</h3>
          <div className="chips"><button className="chip" disabled={busy} onClick={scanFraud}>{t('Signallarni tekshirish')}</button></div>
          {fraudFlags.length ? fraudFlags.map(f=><div className="fraud-card" key={f.id}><div className="admin-row"><b>#{f.id} · {f.reason_code}</b><span className={`severity ${f.severity}`}>{f.severity}</span></div><small>{utc(f.created_at).toLocaleString(lang)}</small><div className="chips"><button className="chip" disabled={busy || f.status==='reviewing'} onClick={()=>updateFraud(f.id,'reviewing')}>{t('Tekshirish')}</button><button className="chip" disabled={busy} onClick={()=>updateFraud(f.id,'resolved')}>{t('Yopish')}</button><button className="chip" disabled={busy} onClick={()=>updateFraud(f.id,'dismissed')}>{t('Bekor qilish')}</button></div></div>) : <p className="muted">{t('Ochiq fraud signali yo‘q.')}</p>}
          <p className="admin-footnote">{t('Admin amallari serverda audit jurnaliga yoziladi. Shaxsiy foydalanuvchi ma’lumotlari bu panelda ko‘rsatilmaydi.')}</p>
        </section>}
        {adminAccess === 'checking' && <p className="admin-footnote">{t('Admin ruxsati tekshirilmoqda…')}</p>}
      </Page>}
          </Boundary>
    </main>
    <nav className="bottom-nav">{nav.map(n=>{const Icon=n.icon;return <button key={n.id} className={active===n.id?'active':''} aria-current={active===n.id?'page':undefined} onClick={()=>setTab(n.id)}><Icon size={20}/><span>{t(n.label)}</span></button>})}</nav>
    {reveal && <GoldenReveal reward={reveal.reward} reduced={motion === 'off' || window.matchMedia('(prefers-reduced-motion: reduce)').matches} onClose={() => setReveal(null)}/>}
  </div>
}
const categoryName = (id: string) => ({ community: 'Hamjamiyat', product: 'Mahsulot', ecosystem: 'Ekotizim', treasury_policy: 'Treasury siyosati' } as Record<string, string>)[id] ?? id
// V38 preview: decoration picked from the UTC date, so everyone sees the same sky.
function Page({title,subtitle,children}:{title:string;subtitle:string;children:ReactNode}){return <section className="page"><h1>{title}</h1><p className="muted">{subtitle}</p><div className="page-content">{children}</div></section>}
function Segments<T extends string>({ value, onPick, items }: { value: T; onPick: (next: T) => void; items: [T, string][] }) {
  return <div className="segments" role="tablist">{items.map(([id, label]) => <button type="button" role="tab" aria-selected={value === id} key={id} onClick={() => onPick(id)}>{t(label)}</button>)}</div>
}
function Stat({label,value}:{label:string;value:string}){return <div className="stat"><small>{label}</small><b>{value}</b></div>}
