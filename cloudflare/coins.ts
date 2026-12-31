import { CHAIN, friendRate, COUNTRIES, COUNTRY_WAIT, CLAN_CHESTS, CLAN_MIN_OWN, RANKS, buy, claimDaily, lightFire, COSTS, fresh, settle, tapOnce, type Up, type Wallet } from '../frontend/src/economy.ts'

const MAX_TAPS_PER_SEC = 15
export const WAR_REWARD = 50_000
export const WAR_MIN = 1_000 // own coins needed last week, so idle accounts earn nothing
/** A member's share never goes below zero: spending older savings cannot hurt teammates. */
export function floorShares(w: any) {
  for (const k of ['base', 'cbase', 'kbase']) if (typeof w[k] === 'number' && w.total < w[k]) w[k] = w.total
}
type Fighter = { cweek?: string; ccode?: string; cbase?: number; pweek?: string; pcode?: string; pscore?: number; warPaid?: string }

/** Server-side coin wallet: the phone only reports taps, the server does the maths. */
export async function syncCoins(db: any, userId: number, body: any) {
  const now = Date.now()
  const row = await db.prepare('SELECT data, ver FROM coin_wallets WHERE user_id = ?1').bind(userId).first()
  const w: Wallet = row ? JSON.parse(row.data) : fresh(now)
  const timed = w as Wallet & { tapAt?: number }
  const limit = Math.floor((now - (timed.tapAt ?? w.at)) / 1000 * MAX_TAPS_PER_SEC)
  // A resent batch (the answer was lost) was already counted.
  const batch = typeof body?.batch === 'string' ? body.batch.slice(0, 40) : '', done = w as Wallet & { tbatch?: string; tact?: string; tn?: number }
  // A batch seen before (its answer was lost): its taps are already counted, and its purchase too when the action is the same.
  const actKey = typeof body?.action === 'string' ? body.action.slice(0, 40) : ''
  const tapReplay = !!batch && done.tbatch === batch
  const actReplay = tapReplay && done.tact === actKey
  const asked = !tapReplay && Number.isInteger(body?.taps) && body.taps > 0 ? body.taps : 0
  if (batch) { done.tbatch = batch; done.tact = actKey }
  let applied = tapReplay ? (done.tn ?? 0) : 0
  // Weekly clan war: count only coins earned this week, in the current clan.
  const monday = new Date(now); monday.setUTCDate(monday.getUTCDate() - ((monday.getUTCDay() + 6) % 7))
  const week = monday.toISOString().slice(0, 10)
  const clan = (await db.prepare('SELECT clan_id FROM clan_members WHERE user_id = ?1').bind(userId).first())?.clan_id ?? 0
  const war = w as Wallet & { week?: string; clan?: number; base?: number }
  const weekBase = war.week === week && war.clan === clan ? war.base : undefined
  if (war.week !== week || war.clan !== clan) { war.week = week; war.clan = clan; war.base = w.total }
  if (asked || !row) timed.tapAt = now
  else timed.tapAt ??= w.at
  // Keep last week's result before anything new is added to the total.
  const fight = w as Wallet & Fighter
  if (fight.cweek && fight.cweek !== week) { fight.pweek = fight.cweek; fight.pcode = fight.ccode; fight.pscore = w.total - (fight.cbase ?? w.total) }
  // Earnings of this wallet (taps and passive income). The inviter gets 5% of it; this wallet is never reduced.
  const before = w.total
  settle(w, now)
  // Permanent clan share: starts at zero on joining and is never reset by the week.
  const team = w as Wallet & { kclan?: number; kbase?: number }
  if (team.kclan !== clan) { team.kbase = team.kclan === undefined ? weekBase ?? w.total : w.total; team.kclan = clan }
  // Country is the player's own choice; a new player starts in the inviter's country.
  const home = w as Wallet & { country?: string; countryAt?: number }
  if (!row) {
    const code = (await db.prepare(`SELECT json_extract(c.data, '$.country') AS code FROM users u
      JOIN coin_wallets c ON c.user_id = u.referred_by WHERE u.telegram_id = ?1`).bind(userId).first())?.code
    if (code) home.country = code
  }
  const pick = typeof body?.action === 'string' && body.action.startsWith('country:') ? body.action.slice(8) : ''
  const known = COUNTRIES.includes(pick) || (/^X\d{1,9}$/.test(pick) && !!(await db.prepare('SELECT 1 AS ok FROM custom_countries WHERE id = ?1').bind(Number(pick.slice(1))).first()))
  if (known && pick !== home.country && now - (home.countryAt ?? 0) >= COUNTRY_WAIT) {
    home.country = pick; home.countryAt = now; countryCache = undefined
  }
  // Weekly country war: only coins earned this week for the current country.
  const last = lastWeek(now)
  if (fight.pweek === last && fight.warPaid !== last && (fight.pscore ?? 0) >= WAR_MIN && (await warWinner(db, now))?.code === fight.pcode) {
    fight.warPaid = last; w.coins += WAR_REWARD; w.total += WAR_REWARD; war.base = (war.base ?? 0) + WAR_REWARD; team.kbase = (team.kbase ?? 0) + WAR_REWARD
  }
  if (home.country && (fight.cweek !== week || fight.ccode !== home.country)) { fight.cweek = week; fight.ccode = home.country; fight.cbase = w.total }
  // Distinct days with real taps: a throwaway account made in one sitting never counts as a friend.
  const seen = w as Wallet & { tapDay?: string; tapDays?: number }, today = new Date(now).toISOString().slice(0, 10)
  if (asked && seen.tapDay !== today) { seen.tapDay = today; seen.tapDays = (seen.tapDays || 0) + 1 }
  for (let i = Math.min(asked, limit, 2000); i > 0 && tapOnce(w); i--) applied++
  // Taps the server accepted for this batch; a resent batch gets the same number back, so the phone subtracts it once.
  if (batch && !tapReplay) done.tn = applied
  const earning = w as Wallet & { earned?: number }
  earning.earned = (earning.earned || 0) + Math.max(0, w.total - before)
  if (actReplay) { /* already applied with this batch: never buy twice */ }
  else if (body?.action === 'daily') claimDaily(w, new Date(now).toISOString().slice(0, 10))
  else if (body?.action === 'fire') lightFire(w, new Date(now).toISOString().slice(0, 10))
  else if (typeof body?.action === 'string' && Object.hasOwn(COSTS, body.action)) buy(w, body.action as Up)
  floorShares(w)
  await chainRewards(db, userId, w, now)
  // The version check stops two parallel requests from spending the same coins.
  const saved = await db.prepare(`INSERT INTO coin_wallets (user_id, data, total, ver) VALUES (?1, ?2, ?3, 1)
    ON CONFLICT(user_id) DO UPDATE SET data = ?2, total = ?3, ver = ver + 1 WHERE ver = ?4`)
    .bind(userId, JSON.stringify(w), Math.floor(w.total), row?.ver ?? 0).run()
  return saved.meta.changes ? { ...w, applied } : null
}

// Same 60 s cache as the country board: many viewers, one heavy query.
let warCache: { db: unknown; at: number; rows: unknown[] } | null = null
export async function clanWar(db: any) {
  if (warCache?.db === db && Date.now() - warCache.at < 60_000) return warCache.rows
  const { results } = await db.prepare(`SELECT c.name, CAST(SUM(json_extract(w.data, '$.total') - json_extract(w.data, '$.kbase')) AS INTEGER) AS score
    FROM clans c JOIN clan_members m ON m.clan_id = c.id JOIN users u ON u.telegram_id = m.user_id AND u.hidden = 0
    JOIN coin_wallets w ON w.user_id = m.user_id
    WHERE json_extract(w.data, '$.kclan') = c.id
    GROUP BY c.id HAVING score > 0 ORDER BY score DESC LIMIT 10`).all()
  warCache = { db, at: Date.now(), rows: results }
  return results
}

export const JOIN_REWARD = 5000
const CHATS = ['golden_egg_kanal', 'golden_egg_chat']

/** One-time reward, paid only after Telegram confirms membership. The bot must be admin in the chat. */
export async function joinReward(db: any, userId: number, chat: unknown, token?: string) {
  if (typeof chat !== 'string' || !CHATS.includes(chat) || !token) return 'bad'
  const res: any = await fetch(`https://api.telegram.org/bot${token.trim()}/getChatMember?chat_id=@${chat}&user_id=${userId}`)
    .then(r => r.json()).catch(() => null)
  if (!res?.ok) return 'unavailable'
  const m = res.result
  if (!(['member', 'administrator', 'creator'].includes(m.status) || (m.status === 'restricted' && m.is_member))) return 'not_joined'
  if (!(await syncRetry(db, userId))) return 'busy'
  const row = await db.prepare('SELECT data, ver FROM coin_wallets WHERE user_id = ?1').bind(userId).first()
  const w = JSON.parse(row.data) as Wallet & { joined?: string[] }
  if (w.joined?.includes(chat)) return 'claimed'
  w.joined = [...(w.joined ?? []), chat]; w.coins += JOIN_REWARD; w.total += JOIN_REWARD
  const saved = await db.prepare('UPDATE coin_wallets SET data = ?2, total = ?3, ver = ver + 1 WHERE user_id = ?1 AND ver = ?4')
    .bind(userId, JSON.stringify(w), Math.floor(w.total), row.ver).run()
  return saved.meta.changes ? 'ok' : 'busy'
}

export { CHAIN }
/** Friend reward: each active friend is paid at the rate of the current tier, for all friends at once. */
async function chainRewards(db: any, userId: number, w: any, now: number) {
  if (now - (w.checked || 0) < 60_000) return // spares D1 reads
  w.checked = now
  const row = await db.prepare(`SELECT COUNT(*) AS n FROM users u JOIN coin_wallets c ON c.user_id = u.telegram_id
    WHERE u.referred_by = ?1 AND json_extract(c.data, '$.taps') >= ?2 AND json_extract(c.data, '$.tapDays') >= ?3`).bind(userId, CHAIN.active, CHAIN.days).first()
  const n = row?.n ?? 0
  const due = n * friendRate(n), paid = w.refPaid || 0
  if (due > paid) { w.coins += due - paid; w.total += due - paid; w.refPaid = due }
  // 5% of every invited friend's earnings. Taken from the friend's total, not from the friend's balance.
  const share = Number((await db.prepare(`SELECT COALESCE(SUM(CAST(COALESCE(json_extract(c.data, '$.earned'), 0) * 0.05 AS INTEGER)), 0) AS s
    FROM users u JOIN coin_wallets c ON c.user_id = u.telegram_id WHERE u.referred_by = ?1`).bind(userId).first())?.s ?? 0)
  const sharePaid = w.refShare || 0
  if (share > sharePaid) { w.coins += share - sharePaid; w.total += share - sharePaid; w.refShare = share }
}

const monday = (now = Date.now()) => { const d = new Date(now); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d }
/** Adds names to player-made countries (codes X1, X2, ...). */
export async function named<T extends { code: string }>(db: any, rows: T[]): Promise<(T & { name?: string })[]> {
  return Promise.all(rows.map(async r => r.code.startsWith('X')
    ? { ...r, name: (await db.prepare('SELECT name FROM custom_countries WHERE id = ?1').bind(Number(r.code.slice(1))).first())?.name }
    : r))
}

/** One country per player. The founder moves in at once. */
export async function createCountry(db: any, userId: number, raw: unknown) {
  const name = typeof raw === 'string' ? raw.normalize('NFKC').trim().replace(/\s+/g, ' ') : ''
  if (!/^[\p{L}\p{M}\p{N} '’ʻ‘-]{3,24}$/u.test(name)) return 'bad'
  if (!(await syncRetry(db, userId))) return 'busy'
  if (await db.prepare('SELECT 1 AS ok FROM custom_countries WHERE owner_id = ?1').bind(userId).first()) return 'owned'
  const made = await db.prepare('INSERT OR IGNORE INTO custom_countries (owner_id, name, name_key) VALUES (?1, ?2, ?3)').bind(userId, name, name.toLowerCase()).run()
  if (!made.meta.changes) return 'taken'
  const id = (await db.prepare('SELECT id FROM custom_countries WHERE owner_id = ?1').bind(userId).first()).id
  const moved = await db.prepare("UPDATE coin_wallets SET data = json_set(data, '$.country', ?2, '$.countryAt', ?3), ver = ver + 1 WHERE user_id = ?1")
    .bind(userId, `X${id}`, Date.now()).run()
  countryCache = undefined
  return moved.meta.changes ? 'ok' : 'busy'
}

const lastWeek = (now: number) => { const d = monday(now); d.setUTCDate(d.getUTCDate() - 7); return d.toISOString().slice(0, 10) }
let winnerCache: { db: unknown; week: string; at: number; row: { code: string; score: number } | null } | undefined
/** Last week's leading country. A wallet holds that week either as current (not yet synced) or as previous. */
export async function warWinner(db: any, now = Date.now()) {
  const week = lastWeek(now)
  if (winnerCache?.db === db && winnerCache.week === week && now - winnerCache.at < 60_000) return winnerCache.row
  const row = await db.prepare(`SELECT code, CAST(SUM(score) AS INTEGER) AS score FROM (
      SELECT w.user_id, json_extract(w.data, '$.ccode') AS code, json_extract(w.data, '$.total') - json_extract(w.data, '$.cbase') AS score
        FROM coin_wallets w WHERE json_extract(w.data, '$.cweek') = ?1
      UNION ALL
      SELECT w.user_id, json_extract(w.data, '$.pcode'), json_extract(w.data, '$.pscore')
        FROM coin_wallets w WHERE json_extract(w.data, '$.pweek') = ?1
    ) f JOIN users u ON u.telegram_id = f.user_id AND u.hidden = 0
    GROUP BY code HAVING SUM(score) > 0 ORDER BY SUM(score) DESC, code LIMIT 1`).bind(week).first()
  winnerCache = { db, week, at: now, row: row ?? null }
  return winnerCache.row
}
let countryCache: { db: unknown; at: number; rows: unknown[] } | undefined
/** Countries by coins earned; cached for a minute to spare D1 reads. */
export async function countryBoard(db: any) {
  if (countryCache?.db === db && Date.now() - countryCache.at < 60_000) return countryCache.rows
  const { results } = await db.prepare(`SELECT json_extract(w.data, '$.country') AS code, COUNT(*) AS players, CAST(SUM(w.total) AS INTEGER) AS score,
      CAST(SUM(CASE WHEN json_extract(w.data, '$.cweek') = ?1 THEN json_extract(w.data, '$.total') - json_extract(w.data, '$.cbase') ELSE 0 END) AS INTEGER) AS week
    FROM coin_wallets w JOIN users u ON u.telegram_id = w.user_id AND u.hidden = 0
    WHERE json_extract(w.data, '$.country') IS NOT NULL
    GROUP BY code ORDER BY week DESC, score DESC, code LIMIT 20`).bind(monday().toISOString().slice(0, 10)).all()
  countryCache = { db, at: Date.now(), rows: results }
  return results
}

export async function leagueBoard(db: any, userId: number, asked: number) {
  const me = await db.prepare('SELECT total, data FROM coin_wallets WHERE user_id = ?1').bind(userId).first()
  const mine = me?.total ?? 0, w = me?.data ? JSON.parse(me.data) : {}
  const own = RANKS.filter(x => mine >= x).length - 1
  const league = Number.isInteger(asked) && asked >= 0 && asked < RANKS.length ? asked : own
  const min = RANKS[league], max = RANKS[league + 1] ?? Number.MAX_SAFE_INTEGER
  const from = 'FROM coin_wallets w JOIN users u ON u.telegram_id = w.user_id AND u.hidden = 0 WHERE w.total >= ?1 AND w.total < ?2'
  // Independent reads run side by side, so the rating opens faster.
  const [{ results }, crew, ahead, countries, champion, self] = await Promise.all([
    db.prepare(`SELECT u.first_name AS name, u.contact_username AS contact, w.total AS score, w.user_id = ?3 AS me ${from} ORDER BY w.total DESC, w.user_id LIMIT 50`).bind(min, max, userId).all() as Promise<{ results: { name: string; contact: string | null; score: number; me: number }[] }>,
    db.prepare(`SELECT COUNT(*) AS joined,
      SUM(CASE WHEN json_extract(c.data, '$.taps') >= 1000 THEN 1 ELSE 0 END) AS active,
      SUM(CASE WHEN json_extract(c.data, '$.tapDays') >= 3 THEN 1 ELSE 0 END) AS loyal
      FROM users u LEFT JOIN coin_wallets c ON c.user_id = u.telegram_id WHERE u.referred_by = ?1`).bind(userId).first(),
    league === own ? db.prepare(`SELECT COUNT(*) AS n ${from} AND w.total > ?3`).bind(min, max, mine).first() : null,
    countryBoard(db).then(rows => named(db, rows as any[])),
    warWinner(db).then(row => named(db, [row].filter(Boolean) as any[])),
    db.prepare('SELECT contact_username AS contact FROM users WHERE telegram_id = ?1').bind(userId).first() as Promise<{ contact: string | null } | null>,
  ])
  return { league, own, mine, position: ahead ? ahead.n + 1 : null, rows: results.map(r => ({ name: r.name, score: r.score, contact: r.contact ?? null, me: !!r.me })), contact: self?.contact ?? null, countries, champion: champion[0] ?? null, me: { taps: w.taps ?? 0, days: w.days ?? 0 }, crew: { joined: crew?.joined ?? 0, active: crew?.active ?? 0, loyal: crew?.loyal ?? 0 }, country: w.country ?? null }
}

/** Clan chest state; with a tier number it also opens that chest, once per player per week. */
export async function clanChest(db: any, userId: number, tier?: unknown) {
  if (!(await syncRetry(db, userId))) return null
  const row = await db.prepare('SELECT data, ver FROM coin_wallets WHERE user_id = ?1').bind(userId).first()
  const w = JSON.parse(row.data)
  const sum = w.clan ? await db.prepare(`SELECT SUM(json_extract(c.data, '$.total') - json_extract(c.data, '$.base')) AS s
    FROM clan_members m JOIN coin_wallets c ON c.user_id = m.user_id
    WHERE m.clan_id = ?1 AND json_extract(c.data, '$.clan') = ?1 AND json_extract(c.data, '$.week') = ?2`).bind(w.clan, w.week).first() : null
  const clan = Math.floor(sum?.s ?? 0), own = w.clan ? Math.floor(w.total - w.base) : 0
  let opened: number[] = w.chest?.week === w.week ? w.chest.got : []
  const i = Number.isInteger(tier) ? tier as number : -1, chest = CLAN_CHESTS[i]
  if (chest && clan >= chest[0] && own >= CLAN_MIN_OWN && !opened.includes(i)) {
    opened = [...opened, i]; w.chest = { week: w.week, got: opened }
    // Gifts do not count towards the next chest: the weekly base moves up with them.
    w.coins += chest[1]; w.total += chest[1]; w.base += chest[1]; if (typeof w.kbase === 'number') w.kbase += chest[1]
    const saved = await db.prepare('UPDATE coin_wallets SET data = ?2, total = ?3, ver = ver + 1 WHERE user_id = ?1 AND ver = ?4')
      .bind(userId, JSON.stringify(w), Math.floor(w.total), row.ver).run()
    if (!saved.meta.changes) return null
  }
  return { member: !!w.clan, clan, own, opened }
}

// The app's own 4-second sync can win the version race; try again instead of failing the player.
async function syncRetry(db: any, userId: number) {
  for (let i = 0; i < 3; i++) { const w = await syncCoins(db, userId, null); if (w) return w }
  return null
}
