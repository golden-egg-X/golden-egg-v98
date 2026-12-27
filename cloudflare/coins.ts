import { COUNTRIES, COUNTRY_WAIT, CLAN_CHESTS, CLAN_MIN_OWN, RANKS, buy, claimDaily, lightFire, COSTS, fresh, settle, tapOnce, type Up, type Wallet } from '../frontend/src/economy.ts'

const MAX_TAPS_PER_SEC = 15

/** Server-side coin wallet: the phone only reports taps, the server does the maths. */
export async function syncCoins(db: any, userId: number, body: any) {
  const now = Date.now()
  const row = await db.prepare('SELECT data, ver FROM coin_wallets WHERE user_id = ?1').bind(userId).first()
  const w: Wallet = row ? JSON.parse(row.data) : fresh(now)
  const timed = w as Wallet & { tapAt?: number }
  const limit = Math.floor((now - (timed.tapAt ?? w.at)) / 1000 * MAX_TAPS_PER_SEC)
  const asked = Number.isInteger(body?.taps) && body.taps > 0 ? body.taps : 0
  // Weekly clan war: count only coins earned this week, in the current clan.
  const monday = new Date(now); monday.setUTCDate(monday.getUTCDate() - ((monday.getUTCDay() + 6) % 7))
  const week = monday.toISOString().slice(0, 10)
  const clan = (await db.prepare('SELECT clan_id FROM clan_members WHERE user_id = ?1').bind(userId).first())?.clan_id ?? 0
  const war = w as Wallet & { week?: string; clan?: number; base?: number }
  if (war.week !== week || war.clan !== clan) { war.week = week; war.clan = clan; war.base = w.total }
  if (asked || !row) timed.tapAt = now
  else timed.tapAt ??= w.at
  settle(w, now)
  // Country is the player's own choice; a new player starts in the inviter's country.
  const home = w as Wallet & { country?: string; countryAt?: number }
  if (!row) {
    const code = (await db.prepare(`SELECT json_extract(c.data, '$.country') AS code FROM users u
      JOIN coin_wallets c ON c.user_id = u.referred_by WHERE u.telegram_id = ?1`).bind(userId).first())?.code
    if (code) home.country = code
  }
  const pick = typeof body?.action === 'string' && body.action.startsWith('country:') ? body.action.slice(8) : ''
  if (COUNTRIES.includes(pick) && pick !== home.country && now - (home.countryAt ?? 0) >= COUNTRY_WAIT) {
    home.country = pick; home.countryAt = now; countryCache = undefined
  }
  // Distinct days with real taps: a throwaway account made in one sitting never counts as a friend.
  const seen = w as Wallet & { tapDay?: string; tapDays?: number }, today = new Date(now).toISOString().slice(0, 10)
  if (asked && seen.tapDay !== today) { seen.tapDay = today; seen.tapDays = (seen.tapDays || 0) + 1 }
  for (let i = Math.min(asked, limit, 2000); i > 0 && tapOnce(w); i--);
  if (body?.action === 'daily') claimDaily(w, new Date(now).toISOString().slice(0, 10))
  else if (body?.action === 'fire') lightFire(w, new Date(now).toISOString().slice(0, 10))
  else if (typeof body?.action === 'string' && Object.hasOwn(COSTS, body.action)) buy(w, body.action as Up)
  await chainRewards(db, userId, w, now)
  // The version check stops two parallel requests from spending the same coins.
  const saved = await db.prepare(`INSERT INTO coin_wallets (user_id, data, total, ver) VALUES (?1, ?2, ?3, 1)
    ON CONFLICT(user_id) DO UPDATE SET data = ?2, total = ?3, ver = ver + 1 WHERE ver = ?4`)
    .bind(userId, JSON.stringify(w), Math.floor(w.total), row?.ver ?? 0).run()
  return saved.meta.changes ? w : null
}

export async function clanWar(db: any) {
  const d = new Date(); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7))
  const { results } = await db.prepare(`SELECT c.name, CAST(SUM(json_extract(w.data, '$.total') - json_extract(w.data, '$.base')) AS INTEGER) AS score
    FROM clans c JOIN clan_members m ON m.clan_id = c.id JOIN users u ON u.telegram_id = m.user_id AND u.hidden = 0
    JOIN coin_wallets w ON w.user_id = m.user_id
    WHERE json_extract(w.data, '$.week') = ?1 AND json_extract(w.data, '$.clan') = c.id
    GROUP BY c.id HAVING score > 0 ORDER BY score DESC LIMIT 10`).bind(d.toISOString().slice(0, 10)).all()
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

export const CHAIN = { active: 1000, days: 2, friend: 5000, inviter: 20000, squad: 5, squadBonus: 100000 }
/** Dark chain: both sides are paid once the friend really plays. One level only, each friend counted once. */
async function chainRewards(db: any, userId: number, w: any, now: number) {
  if (now - (w.checked || 0) < 60_000) return // spares D1 reads
  w.checked = now
  const pay = (n: number) => { w.coins += n; w.total += n }
  if (!w.welcomed && w.taps >= CHAIN.active && w.tapDays >= CHAIN.days) {
    const me = await db.prepare('SELECT referred_by FROM users WHERE telegram_id = ?1').bind(userId).first()
    if (me?.referred_by) { w.welcomed = true; pay(CHAIN.friend) }
  }
  const row = await db.prepare(`SELECT COUNT(*) AS n FROM users u JOIN coin_wallets c ON c.user_id = u.telegram_id
    WHERE u.referred_by = ?1 AND json_extract(c.data, '$.taps') >= ?2 AND json_extract(c.data, '$.tapDays') >= ?3`).bind(userId, CHAIN.active, CHAIN.days).first()
  const n = row?.n ?? 0, paid = w.paid || 0
  if (n <= paid) return
  pay((n - paid) * CHAIN.inviter + (Math.floor(n / CHAIN.squad) - Math.floor(paid / CHAIN.squad)) * CHAIN.squadBonus)
  w.paid = n
}

let countryCache: { db: unknown; at: number; rows: unknown[] } | undefined
/** Countries by coins earned; cached for a minute to spare D1 reads. */
export async function countryBoard(db: any) {
  if (countryCache?.db === db && Date.now() - countryCache.at < 60_000) return countryCache.rows
  const { results } = await db.prepare(`SELECT json_extract(w.data, '$.country') AS code, COUNT(*) AS players, CAST(SUM(w.total) AS INTEGER) AS score
    FROM coin_wallets w JOIN users u ON u.telegram_id = w.user_id AND u.hidden = 0
    WHERE json_extract(w.data, '$.country') IS NOT NULL
    GROUP BY code ORDER BY score DESC, code LIMIT 20`).bind().all()
  countryCache = { db, at: Date.now(), rows: results }
  return results
}

export async function leagueBoard(db: any, userId: number, asked: number) {
  const mine = (await db.prepare('SELECT total FROM coin_wallets WHERE user_id = ?1').bind(userId).first())?.total ?? 0
  const own = RANKS.filter(x => mine >= x).length - 1
  const league = Number.isInteger(asked) && asked >= 0 && asked < RANKS.length ? asked : own
  const min = RANKS[league], max = RANKS[league + 1] ?? Number.MAX_SAFE_INTEGER
  const from = 'FROM coin_wallets w JOIN users u ON u.telegram_id = w.user_id AND u.hidden = 0 WHERE w.total >= ?1 AND w.total < ?2'
  const { results } = await db.prepare(`SELECT u.first_name AS name, w.total AS score ${from} ORDER BY w.total DESC, w.user_id LIMIT 50`).bind(min, max).all()
  const raw = (await db.prepare('SELECT data FROM coin_wallets WHERE user_id = ?1').bind(userId).first())?.data
  const w = raw ? JSON.parse(raw) : {}
  const crew = await db.prepare(`SELECT COUNT(*) AS joined,
      SUM(CASE WHEN json_extract(c.data, '$.taps') >= 1000 THEN 1 ELSE 0 END) AS active,
      SUM(CASE WHEN json_extract(c.data, '$.tapDays') >= 3 THEN 1 ELSE 0 END) AS loyal
    FROM users u LEFT JOIN coin_wallets c ON c.user_id = u.telegram_id WHERE u.referred_by = ?1`).bind(userId).first()
  const ahead = league === own ? await db.prepare(`SELECT COUNT(*) AS n ${from} AND w.total > ?3`).bind(min, max, mine).first() : null
  return { league, own, mine, position: ahead ? ahead.n + 1 : null, rows: results, countries: await countryBoard(db), me: { taps: w.taps ?? 0, days: w.days ?? 0 }, crew: { joined: crew?.joined ?? 0, active: crew?.active ?? 0, loyal: crew?.loyal ?? 0 }, country: (await db.prepare("SELECT json_extract(data, '$.country') AS code FROM coin_wallets WHERE user_id = ?1").bind(userId).first())?.code ?? null }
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
    w.coins += chest[1]; w.total += chest[1]; w.base += chest[1]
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
