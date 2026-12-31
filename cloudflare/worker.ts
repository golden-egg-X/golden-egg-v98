import { sendReminders, setReminder } from './reminders.ts';
import { broadcastStatus, createBroadcast, sendBroadcast } from './broadcast.ts';
import { verifyInitData, type Verified } from './telegram.ts';
import { botWebhook } from './bot.ts';
import { syncCoins, clanWar, joinReward, leagueBoard, named, createCountry, clanChest } from './coins.ts';
import { playGame } from './games.ts';
import { sendCoins } from './transfer.ts';
import { sendSupport } from './support.ts';
import { ensureSchema, setup, webhookSecret } from './setup.ts';

export interface Env {
  DB: D1Database;
  ASSETS: Fetcher;
  /** Secret: `wrangler secret put TELEGRAM_BOT_TOKEN` */
  TELEGRAM_BOT_TOKEN?: string; TELEGRAM_WEBHOOK_SECRET?: string;
  /** Mini App link, e.g. https://t.me/YourBot/app */
  MINI_APP_URL?: string;
  /** "true" only for local development (.dev.vars). Never enable in production. */
  DEV_AUTH?: string;
  /** Comma-separated Telegram user IDs allowed to use admin APIs. Configure as a Worker secret/var. */
  ADMIN_TELEGRAM_IDS?: string;
  /** Seconds to reuse a ranking, to stay inside D1's free daily row reads. 0 or unset = off. */
  LEADERBOARD_CACHE_SECONDS?: string;
}

const EGG = { gold: 50, xp: 10 };
// Fixed rewards and fixed collection items: nothing is random or paid.
const EGGS = {
  bronze: { title: 'Bronza', ...EGG, kind: 'egg', need: 'Har doim ochiq', items: ['Bronza pat', 'Bronza uya', 'Bronza toj'] },
  silver: { title: 'Kumush', gold: 75, xp: 15, kind: 'egg_silver', need: '3-darajadan', items: ['Kumush pat', 'Kumush uya', 'Kumush toj'] },
  gold: { title: 'Oltin', gold: 100, xp: 25, kind: 'egg_gold', need: '7 kun tuxum ochgach', items: ['Oltin pat', 'Oltin uya', 'Oltin toj'] },
} as const;
type EggType = keyof typeof EGGS;
/** How many openings of one category unlock its 1st, 2nd and 3rd item. */
const ITEM_AT = [1, 3, 7];
const EGG_KINDS = `('egg', 'egg_silver', 'egg_gold')`;
// GOLD mukofoti olib tashlandi: do'st mukofoti endi tanga bilan beriladi (coins.ts, friendRate). Yozuvlar statistika uchun qoladi.
const REFERRAL = { verified: 0, day3: 0, day7: 0 };
// Anti-farming: a friend counts after playing on 2 days; one inviter is paid for at most 10 new friends a day.
const REFERRAL_VERIFY_DAYS = 2;
const REFERRAL_DAILY_CAP = 10;
// Vazifalar: har biri serverda haqiqiy holat bo'yicha tekshiriladi. Mukofot faqat bir marta beriladi.
const TASKS = {
  sub_channel: { title: 'Kanalga obuna bo‘lish', gold: 0, xp: 10, daily: false },
  sub_group: { title: 'Guruhga obuna bo‘lish', gold: 0, xp: 10, daily: false },
  first_egg: { title: 'Birinchi tuxumni ochish', gold: 25, xp: 5, daily: false },
  invite_5: { title: '5 ta do‘st taklif qilish', gold: 100, xp: 20, daily: false },
  invite_10: { title: '10 ta do‘st taklif qilish', gold: 250, xp: 50, daily: false },
  join_country: { title: 'Davlatga qo‘shilish', gold: 50, xp: 10, daily: false },
  join_clan: { title: 'Klanga qo‘shilish', gold: 50, xp: 10, daily: false },
} as const;
const TASK_HINT: Record<TaskIdLoose, string> = {
  sub_channel: 'Avval kanalga obuna bo‘ling.',
  sub_group: 'Avval kanalga, keyin guruhga obuna bo‘ling.',
  first_egg: 'Avval birinchi tuxumingizni oching.',
  invite_5: 'Hali 5 ta tasdiqlangan do‘st yo‘q.',
  invite_10: 'Hali 10 ta tasdiqlangan do‘st yo‘q.',
  join_country: 'Avval davlatni tanlang.',
  join_clan: 'Avval klanga qo‘shiling.',
};
type TaskIdLoose = keyof typeof TASKS;
type TaskId = keyof typeof TASKS;

// Achievements are evaluated from authoritative ledger/account data, never client progress.
const ACHIEVEMENTS = {
  first_egg: { title: 'Birinchi tuxum', description: 'Birinchi tuxumingizni oching.', gold: 25, xp: 10, goal: 1, metric: 'eggs' },
  collector_7: { title: 'To‘plovchi', description: 'Jami 7 ta tuxum oching.', gold: 75, xp: 25, goal: 7, metric: 'eggs' },
  collector_30: { title: 'Usta to‘plovchi', description: 'Jami 30 ta tuxum oching.', gold: 200, xp: 75, goal: 30, metric: 'eggs' },
  level_5: { title: 'Tajribali o‘yinchi', description: '5-darajaga yeting.', gold: 100, xp: 30, goal: 5, metric: 'level' },
  inviter_1: { title: 'Do‘st taklif qiluvchi', description: 'Bitta haqiqiy taklifni tasdiqlating.', gold: 100, xp: 20, goal: 1, metric: 'referrals' },
} as const;
type AchievementId = keyof typeof ACHIEVEMENTS;

const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
});

const today = () => new Date().toISOString().slice(0, 10);

/** Monday (UTC) of the current week. */
function weekStart(): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
}

export const levelFor = (xp: number) => Math.min(100, 1 + Math.floor(xp / 100));

export function rankFor(level: number): string {
  const ranks: [number, string][] = [[5, 'Beginner'], [10, 'Trader'], [20, 'Expert'], [35, 'Master'], [50, 'Diamond'], [75, 'Legend']];
  return ranks.find(([max]) => level <= max)?.[1] ?? 'King';
}

async function authenticate(request: Request, env: Env): Promise<Verified | null> {
  const header = request.headers.get('authorization') ?? '';
  if (header.startsWith('tma ') && env.TELEGRAM_BOT_TOKEN) {
    return verifyInitData(header.slice(4), env.TELEGRAM_BOT_TOKEN.trim()); // /setup trims it too
  }
  const local = ['localhost', '127.0.0.1'].includes(new URL(request.url).hostname);
  if (env.DEV_AUTH === 'true' && local) return { user: { id: 1, first_name: 'Dev' }, startParam: null };
  return null;
}

/** Bot username, asked from Telegram once per token, so no extra variable is needed. */
const botNames = new Map<string, string>();
async function botUsername(token?: string): Promise<string | null> {
  if (!token) return null;
  if (!botNames.has(token)) {
    try {
      const res = await fetch(`https://api.telegram.org/bot${token.trim()}/getMe`);
      const data = await res.json() as { ok?: boolean; result?: { username?: string } };
      if (data.ok && data.result?.username) botNames.set(token, data.result.username);
    } catch { return null; }
  }
  return botNames.get(token) ?? null;
}

// Ulashish matni: kartochka va oddiy matn bir xil ohangda (ilovadagi matn ham shunday).
const SHARE_COPY = {
  uz: { lines: ['⚔️ Davlatingiz uchun jang qiling', '🎮 O‘yin o‘ynab tanga yig‘ing', '👑 Reytingda yuqoriga chiqing'], cta: 'Hoziroq qo‘shiling', button: '🔥 O‘ynash' },
  ru: { lines: ['⚔️ Сражайтесь за свою страну', '🎮 Играйте и копите монеты', '👑 Поднимайтесь в рейтинге'], cta: 'Присоединяйтесь', button: '🔥 Играть' },
  en: { lines: ['⚔️ Fight for your country', '🎮 Play games and collect coins', '👑 Climb the ranking'], cta: 'Join now', button: '🔥 Play' },
} as const

/** A Mini App link (t.me/bot/app) carries the code itself; otherwise the friend goes through /start in the bot. */
async function referralLinkFor(env: Env, id: number): Promise<string | null> {
  const app = env.MINI_APP_URL?.trim().replace(/\/+$/, '');
  if (app && /^https:\/\/t\.me\/\w+\/\w+$/.test(app)) return `${app}?startapp=ref_${id}`;
  const bot = await botUsername(env.TELEGRAM_BOT_TOKEN);
  return bot ? `https://t.me/${bot}?start=ref_${id}` : null;
}

/** The referrer is bound only when the account is first created, from signed data. */
async function ensureUser(db: D1Database, { user, startParam }: Verified) {
  const match = /^ref_(\d{1,15})(?:_d\d{1,9})?$/.exec(startParam ?? '');
  const referrer = match ? Number(match[1]) : null;
  await db.batch([
    db.prepare(`INSERT OR IGNORE INTO users (telegram_id, first_name, username, referred_by)
      VALUES (?1, ?2, ?3, (SELECT telegram_id FROM users WHERE telegram_id = ?4 AND telegram_id <> ?1))`)
      .bind(user.id, user.first_name, user.username ?? null, referrer),
    // Write only when the name really changed, to spare D1's write quota.
    db.prepare('UPDATE users SET first_name = ?2, username = ?3 WHERE telegram_id = ?1 AND (first_name IS NOT ?2 OR username IS NOT ?3)')
      .bind(user.id, user.first_name, user.username ?? null),
  ]);
}

async function getProfile(db: D1Database, id: number, env?: Env) {
  const row = await db.prepare(`SELECT u.first_name, u.username, u.contact_username, u.hidden,
      COALESCE(SUM(l.gold), 0) AS gold, COALESCE(SUM(l.xp), 0) AS xp,
      (SELECT COUNT(*) FROM users r WHERE r.referred_by = u.telegram_id) AS invited,
      (SELECT COUNT(*) FROM ledger v WHERE v.user_id = u.telegram_id AND v.kind = 'ref_verified') AS referrals,
      EXISTS (SELECT 1 FROM ledger e WHERE e.idem_key = 'egg:' || u.telegram_id || ':' || ?2) AS egg_opened
    FROM users u LEFT JOIN ledger l ON l.user_id = u.telegram_id
    WHERE u.telegram_id = ?1 GROUP BY u.telegram_id`)
    .bind(id, today())
    .first<{ first_name: string; username: string | null; contact_username: string | null; hidden: number; gold: number; xp: number; invited: number; referrals: number; egg_opened: number }>();
  if (!row) throw new Error('user missing');
  const level = levelFor(row.xp);
  return {
    username: row.username ?? row.first_name,
    contact: row.contact_username,
    gold: row.gold,
    xp: row.xp,
    level,
    rank: rankFor(level),
    invited: row.invited,
    referrals: row.referrals,
    hidden: row.hidden === 1,
    eggOpened: row.egg_opened === 1,
    referralLink: env ? await referralLinkFor(env, id) : null,
  };
}

/** Reward the inviter once per milestone, based on distinct days the invitee played. */
function referralStatement(db: D1Database, invitee: number, kind: string, days: number, gold: number) {
  return db.prepare(`INSERT OR IGNORE INTO ledger (user_id, idem_key, kind, gold, day)
    SELECT referred_by, ?1 || ':' || telegram_id, ?1, ?2, ?3 FROM users
    WHERE telegram_id = ?4 AND referred_by IS NOT NULL
      AND (SELECT COUNT(*) FROM ledger WHERE user_id = ?4 AND kind IN ${EGG_KINDS}) >= ?5
      -- A capped friend is retried on their next egg day; later milestones need the verified one first.
      AND CASE WHEN ?1 = 'ref_verified'
        THEN (SELECT COUNT(*) FROM ledger c WHERE c.user_id = users.referred_by AND c.kind = 'ref_verified' AND c.day = ?3) < ${REFERRAL_DAILY_CAP}
        ELSE EXISTS (SELECT 1 FROM ledger v WHERE v.idem_key = 'ref_verified:' || users.telegram_id) END`)
    .bind(kind, gold, today(), invitee, days);
}

/** Aggregate-only referral funnel. A referral is verified after one genuine egg day
 * and active after three distinct UTC days; raw invitee IDs are never returned. */
async function referralFunnel(db: D1Database, id: number) {
  const row = await db.prepare(`SELECT COUNT(*) AS registered,
      SUM(CASE WHEN (SELECT COUNT(DISTINCT day) FROM ledger l
        WHERE l.user_id = u.telegram_id AND l.kind IN ${EGG_KINDS}) >= ${REFERRAL_VERIFY_DAYS} THEN 1 ELSE 0 END) AS verified,
      SUM(CASE WHEN (SELECT COUNT(DISTINCT day) FROM ledger l
        WHERE l.user_id = u.telegram_id AND l.kind IN ${EGG_KINDS}) >= 3 THEN 1 ELSE 0 END) AS active
    FROM users u WHERE u.referred_by = ?1`).bind(id)
    .first<{ registered: number; verified: number | null; active: number | null }>();
  const shares = await db.prepare(`SELECT COUNT(*) AS total FROM product_events
    WHERE user_id = ?1 AND event_name = 'referral_link_shared'`)
    .bind(id).first<{ total: number }>();
  return {
    shares: shares?.total ?? 0,
    registered: row?.registered ?? 0,
    verified: row?.verified ?? 0,
    active: row?.active ?? 0,
    criteria: { verified: 'Kamida 2 alohida UTC kunda tuxum ochish', active: 'Kamida 3 alohida UTC kunda tuxum ochish' },
  };
}

async function listEggs(db: D1Database, id: number) {
  const { results } = await db.prepare('SELECT kind, COUNT(*) AS n, SUM(xp) AS xp FROM ledger WHERE user_id = ? GROUP BY kind')
    .bind(id).all<{ kind: string; n: number; xp: number }>();
  const count = (kind: string) => results.find((r) => r.kind === kind)?.n ?? 0;
  const level = levelFor(results.reduce((sum, r) => sum + r.xp, 0));
  const days = Object.values(EGGS).reduce((sum, e) => sum + count(e.kind), 0);
  const unlocked: Record<EggType, boolean> = { bronze: true, silver: level >= 3, gold: days >= 7 };
  return (Object.keys(EGGS) as EggType[]).map((type) => {
    const { title, gold, xp, need, kind, items } = EGGS[type];
    const opened = count(kind);
    return { id: type, title, gold, xp, need, opened, unlocked: unlocked[type],
      items: items.map((name, i) => ({ name, at: ITEM_AT[i], owned: opened >= ITEM_AT[i] })) };
  });
}

async function openEgg(db: D1Database, id: number, type: EggType): Promise<boolean> {
  const egg = EGGS[type];
  const day = today();
  const [claim] = await db.batch([
    db.prepare(`INSERT OR IGNORE INTO ledger (user_id, idem_key, kind, gold, xp, day) VALUES (?, ?, ?, ?, ?, ?)`)
      .bind(id, `egg:${id}:${day}`, egg.kind, egg.gold, egg.xp, day),
    referralStatement(db, id, 'ref_verified', REFERRAL_VERIFY_DAYS, REFERRAL.verified),
    referralStatement(db, id, 'ref_day3', 3, REFERRAL.day3),
    referralStatement(db, id, 'ref_day7', 7, REFERRAL.day7),
  ]);
  return (claim.meta.changes ?? 0) > 0;
}

// Echo Hunt: one hidden signal per UTC day. Cosmetic only: no GOLD, no XP, no ledger entry.
const ECHO_LORE = [
  'Har bir yoriq yangi olamga ochilgan eshik.',
  'Oltin nur eski yulduzlarni yana uyg‘otdi.',
  'Tuxum xotirasi tunda ham porlab turadi.',
  'Sokin osmonda bitta signal kutib turardi.',
  'Yulduzlar yo‘li faqat sabr qilganlarga ochiladi.',
  'Qadimiy belgi: kashf etilgan narsa hech qachon yo‘qolmaydi.',
];
// Deterministic per day, so the same day always gives the same fragment.
const echoIndex = (day: string) => [...day].reduce((sum, c) => sum + c.charCodeAt(0), 0) % ECHO_LORE.length;

async function echoStatus(db: D1Database, id: number) {
  const day = today();
  const row = await db.prepare('SELECT lore_index FROM echo_finds WHERE user_id = ? AND day = ?').bind(id, day).first<{ lore_index: number }>();
  // The fragment is revealed only after the player has found today's signal.
  return { day, found: !!row, lore: row ? ECHO_LORE[row.lore_index] : null };
}

async function echoFind(db: D1Database, id: number): Promise<Response> {
  const day = today();
  const index = echoIndex(day);
  // INSERT OR IGNORE makes concurrent taps safe: the signal can be recorded once per day.
  const result = await db.prepare('INSERT OR IGNORE INTO echo_finds (user_id, day, lore_index) VALUES (?, ?, ?)').bind(id, day, index).run();
  return json({ day, found: true, created: (result.meta.changes ?? 0) > 0, lore: ECHO_LORE[index] });
}

const taskKey = (id: number, task: TaskId) => `task:${task}:${id}${TASKS[task].daily ? `:${today()}` : ''}`;

async function listTasks(db: D1Database, id: number) {
  const ids = Object.keys(TASKS) as TaskId[];
  const done = await Promise.all(ids.map((t) => db.prepare('SELECT 1 AS x FROM ledger WHERE idem_key = ?').bind(taskKey(id, t)).first()));
  return ids.map((t, i) => ({ id: t, ...TASKS[t], done: done[i] !== null }));
}

/** Server-side check for each task. Returns true when done, a Response when the check itself failed. */
async function taskDone(db: D1Database, id: number, task: TaskId, env: { TELEGRAM_BOT_TOKEN?: string }): Promise<boolean | Response> {
  if (task === 'sub_channel' || task === 'sub_group') {
    // The group comes after the channel: its mission opens only once the channel mission is claimed.
    if (task === 'sub_group' && !(await db.prepare('SELECT 1 AS x FROM ledger WHERE idem_key = ?').bind(taskKey(id, 'sub_channel')).first())) return false;
    const chat = task === 'sub_channel' ? 'golden_egg_kanal' : 'golden_egg_chat';
    const status = await joinReward(db, id, chat, env.TELEGRAM_BOT_TOKEN);
    if (status === 'unavailable') return json({ detail: 'Telegram tekshiruvi hozir ishlamayapti.' }, 503);
    if (status === 'busy') return json({ detail: 'Iltimos, bir oz kutib qayta urinib ko‘ring.' }, 409);
    return status === 'ok' || status === 'claimed';
  }
  if (task === 'first_egg') {
    return !!(await db.prepare(`SELECT 1 AS x FROM ledger WHERE user_id = ?1 AND kind IN ${EGG_KINDS} LIMIT 1`).bind(id).first());
  }
  if (task === 'invite_5' || task === 'invite_10') {
    const need = task === 'invite_5' ? 5 : 10;
    return (await achievementProgress(db, id)).referrals >= need;
  }
  if (task === 'join_country') {
    const row = await db.prepare('SELECT json_extract(data, \'$.country\') AS country FROM coin_wallets WHERE user_id = ?1').bind(id).first<{ country: string | null }>();
    return !!row?.country;
  }
  if (task === 'join_clan') {
    return !!(await db.prepare('SELECT 1 AS x FROM clan_members WHERE user_id = ?1').bind(id).first());
  }
  return false;
}

async function claimTask(db: D1Database, id: number, task: TaskId, env: { TELEGRAM_BOT_TOKEN?: string }): Promise<Response> {
  const done = await taskDone(db, id, task, env);
  if (done instanceof Response) return done;
  if (!done) return json({ detail: TASK_HINT[task] }, 400);
  const { gold, xp } = TASKS[task];
  const result = await db.prepare('INSERT OR IGNORE INTO ledger (user_id, idem_key, kind, gold, xp, day) VALUES (?, ?, ?, ?, ?, ?)')
    .bind(id, taskKey(id, task), `task_${task}`, gold, xp, today()).run();
  if (!result.meta.changes) return json({ detail: 'Bu vazifa mukofoti olingan.' }, 409);
  return json({ reward: { gold, xp } });
}

async function achievementProgress(db: D1Database, id: number) {
  const row = await db.prepare(`SELECT
      COALESCE(SUM(xp), 0) AS xp,
      (SELECT COUNT(*) FROM ledger WHERE user_id = ?1 AND kind IN ${EGG_KINDS}) AS eggs,
      (SELECT COUNT(*) FROM ledger WHERE user_id = ?1 AND kind = 'ref_verified') AS referrals
    FROM ledger WHERE user_id = ?1`).bind(id)
    .first<{ xp: number; eggs: number; referrals: number }>();
  return { xp: row?.xp ?? 0, eggs: row?.eggs ?? 0, referrals: row?.referrals ?? 0 };
}

async function listAchievements(db: D1Database, id: number) {
  const progress = await achievementProgress(db, id);
  const { results } = await db.prepare("SELECT idem_key FROM ledger WHERE user_id = ?1 AND kind = 'achievement'")
    .bind(id).all<{ idem_key: string }>();
  const claimed = new Set(results.map((r) => r.idem_key));
  return (Object.keys(ACHIEVEMENTS) as AchievementId[]).map((key) => {
    const a = ACHIEVEMENTS[key];
    const current = a.metric === 'eggs' ? progress.eggs : a.metric === 'level' ? levelFor(progress.xp) : progress.referrals;
    return { id: key, title: a.title, description: a.description, gold: a.gold, xp: a.xp,
      progress: Math.min(current, a.goal), goal: a.goal, completed: current >= a.goal,
      claimed: claimed.has(`achievement:${id}:${key}`) };
  });
}

async function claimAchievement(db: D1Database, id: number, key: AchievementId): Promise<Response> {
  const progress = await achievementProgress(db, id);
  const a = ACHIEVEMENTS[key];
  const current = a.metric === 'eggs' ? progress.eggs : a.metric === 'level' ? levelFor(progress.xp) : progress.referrals;
  if (current < a.goal) return json({ detail: 'Yutuq hali bajarilmagan.' }, 403);
  const result = await db.prepare(`INSERT OR IGNORE INTO ledger (user_id, idem_key, kind, gold, xp, day)
    VALUES (?, ?, 'achievement', ?, ?, ?)`)
    .bind(id, `achievement:${id}:${key}`, a.gold, a.xp, today()).run();
  if (!result.meta.changes) return json({ detail: 'Bu yutuq mukofoti oldin olingan.' }, 409);
  return json({ reward: { gold: a.gold, xp: a.xp }, achievements: await listAchievements(db, id) });
}

type ScoreRow = { id: number; name: string; score: number };
const boards = new WeakMap<object, Map<string, { until: number; rows: ScoreRow[] }>>();

async function leaderboard(db: D1Database, id: number, type: string, ttl = 0) {
  const score = type === 'referral'
    ? `SUM(CASE WHEN l.kind = 'ref_verified' THEN 1 ELSE 0 END)`
    : type === 'games' ? 'SUM(l.points)' : 'SUM(l.xp)';
  const from = type === 'games' ? 'game_points' : 'ledger';
  const since = type === 'weekly' ? weekStart() : type === 'monthly' ? `${today().slice(0, 7)}-01` : '0000-00-00';
  // Everyone who is not hidden sees the same rows, so they can share one cached copy.
  const shared = ttl > 0 && !(await db.prepare('SELECT hidden FROM users WHERE telegram_id = ?1').bind(id).first<{ hidden: number }>())?.hidden;
  const cache = boards.get(db) ?? new Map<string, { until: number; rows: ScoreRow[] }>();
  boards.set(db, cache);
  const hit = shared ? cache.get(`${type}:${since}`) : undefined;
  const results = hit && hit.until > Date.now() ? hit.rows : (await db.prepare(`SELECT u.telegram_id AS id, COALESCE(u.username, u.first_name) AS name, ${score} AS score
    FROM ${from} l JOIN users u ON u.telegram_id = l.user_id
    WHERE l.day >= ?1 AND (u.hidden = 0 OR u.telegram_id = ?2)
    GROUP BY u.telegram_id HAVING score > 0 ORDER BY score DESC, u.telegram_id LIMIT 50`)
    .bind(since, id).all<ScoreRow>()).results;
  if (shared && results !== hit?.rows) cache.set(`${type}:${since}`, { until: Date.now() + ttl * 1000, rows: results });
  // Telegram IDs of other players are never sent to the client.
  return results.map((r, i) => ({ position: i + 1, name: r.name, score: r.score, me: r.id === id }));
}


// Optional Telegram @username. Letters, digits and _, 5–32 characters, starting with a letter (Telegram's own rule).
const CONTACT = /^[A-Za-z][A-Za-z0-9_]{4,31}$/;
/** Sets or clears the player's own contact. The id is taken from signed initData, so nobody can change someone else's. */
async function setContact(db: D1Database, id: number, body: unknown) {
  const raw = (body as { username?: unknown } | null)?.username;
  if (raw !== null && typeof raw !== 'string') return json({ detail: 'Noto‘g‘ri so‘rov.' }, 400);
  const value = typeof raw === 'string' ? raw.trim().replace(/^@/, '') : '';
  if (value && !CONTACT.test(value)) return json({ detail: 'Username 5–32 belgi: harf, raqam yoki _, harf bilan boshlanadi.' }, 400);
  await db.prepare('UPDATE users SET contact_username = ?1 WHERE telegram_id = ?2').bind(value || null, id).run();
  return json({ contact: value || null });
}

const PRODUCT_EVENTS = new Set([
  'app_open', 'onboarding_completed', 'referral_link_shared',
  'campaign_viewed', 'campaign_joined', 'mission_completed',
  'wallet_connect_started', 'wallet_connected',
]);

// Dates may be ISO or SQLite "YYYY-MM-DD HH:MM:SS" (UTC), so compare instants, not strings.
const instant = (s: string) => Date.parse(/^\d{4}-\d\d-\d\d \d/.test(s) ? `${s.replace(' ', 'T')}Z` : s);
function campaignIsLive(c: { status: string; starts_at: string | null; ends_at: string | null }, now = Date.now()) {
  return c.status === 'active' && (!c.starts_at || instant(c.starts_at) <= now) && (!c.ends_at || instant(c.ends_at) >= now);
}

async function listCampaigns(db: D1Database, id: number) {
  const { results } = await db.prepare(`SELECT c.id, c.title, c.description, c.starts_at, c.ends_at,
      c.goal_count, c.reward_budget_gold,
      (SELECT COUNT(*) FROM campaign_participants p WHERE p.campaign_id = c.id AND p.status IN ('joined','qualified','rewarded')) AS participants,
      (SELECT status FROM campaign_participants p WHERE p.campaign_id = c.id AND p.user_id = ?1) AS my_status
    FROM campaigns c
    WHERE c.status = 'active' AND (c.starts_at IS NULL OR datetime(c.starts_at) <= datetime('now'))
      AND (c.ends_at IS NULL OR datetime(c.ends_at) >= datetime('now'))
    ORDER BY c.starts_at IS NOT NULL, c.starts_at ASC, c.created_at DESC LIMIT 50`)
    .bind(id).all<any>();
  return results.map((c) => ({ ...c, joined: c.my_status !== null, my_status: c.my_status }));
}

async function getCampaign(db: D1Database, id: number, campaignId: string) {
  const c = await db.prepare(`SELECT c.id, c.title, c.description, c.status, c.starts_at, c.ends_at,
      c.goal_count, c.reward_budget_gold,
      (SELECT COUNT(*) FROM campaign_participants p WHERE p.campaign_id = c.id AND p.status IN ('joined','qualified','rewarded')) AS participants,
      (SELECT status FROM campaign_participants p WHERE p.campaign_id = c.id AND p.user_id = ?2) AS my_status
    FROM campaigns c WHERE c.id = ?1`).bind(campaignId, id).first<any>();
  if (!c || !campaignIsLive(c)) return null;
  return { ...c, joined: c.my_status !== null, my_status: c.my_status };
}

async function joinCampaign(db: D1Database, id: number, campaignId: string): Promise<Response> {
  const campaign = await db.prepare(`SELECT id, status, starts_at, ends_at FROM campaigns WHERE id = ?1`)
    .bind(campaignId).first<any>();
  if (!campaign) return json({ detail: 'Kampaniya topilmadi.' }, 404);
  if (!campaignIsLive(campaign)) return json({ detail: 'Kampaniya hozir faol emas.' }, 409);
  const result = await db.prepare(`INSERT OR IGNORE INTO campaign_participants (campaign_id, user_id, status)
    VALUES (?1, ?2, 'joined')`).bind(campaignId, id).run();
  if (!result.meta.changes) {
    const existing = await db.prepare('SELECT status FROM campaign_participants WHERE campaign_id = ?1 AND user_id = ?2')
      .bind(campaignId, id).first<{ status: string }>();
    return json({ joined: true, already_joined: true, status: existing?.status ?? 'joined' });
  }
  await db.prepare(`INSERT INTO product_events (user_id, event_name, source, properties_json)
    VALUES (?1, 'campaign_joined', 'campaign_api', ?2)`)
    .bind(id, JSON.stringify({ campaign_id: campaignId })).run();
  return json({ joined: true, already_joined: false, status: 'joined' }, 201);
}

async function recordProductEvent(db: D1Database, id: number, body: any): Promise<Response> {
  if (!body || typeof body.event !== 'string' || !PRODUCT_EVENTS.has(body.event)) {
    return json({ detail: 'Hodisa turi ruxsat etilmagan.' }, 400);
  }
  const source = typeof body.source === 'string' ? body.source.slice(0, 40) : null;
  const raw = body.properties && typeof body.properties === 'object' && !Array.isArray(body.properties)
    ? body.properties as Record<string, unknown> : {};
  // Strict key allow-list: never accept wallet addresses, message text, initData or arbitrary profile data.
  const properties: Record<string, string | number | boolean> = {};
  for (const key of ['screen', 'campaign_id', 'mission_id', 'wallet_provider', 'result'] as const) {
    const value = raw[key];
    if (typeof value === 'string' && value.length <= 80 && /^[a-zA-Z0-9 _-]*$/.test(value)) properties[key] = value;
    else if (typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 1000000) properties[key] = value;
    else if (typeof value === 'boolean') properties[key] = value;
  }
  const encoded = JSON.stringify(properties);
  if (encoded.length > 500) return json({ detail: 'Hodisa ma’lumotlari juda katta.' }, 400);
  // Simple per-user write guard. This is defense-in-depth, not a replacement for edge rate limiting.
  const recent = await db.prepare(`SELECT COUNT(*) AS n FROM product_events
    WHERE user_id = ?1 AND occurred_at >= datetime('now', '-1 minute')`).bind(id)
    .first<{ n: number }>();
  if ((recent?.n ?? 0) >= 60) return json({ detail: 'Juda ko‘p so‘rov. Biroz kuting.' }, 429);
  await db.prepare(`INSERT INTO product_events (user_id, event_name, source, properties_json)
    VALUES (?1, ?2, ?3, ?4)`).bind(id, body.event, source, encoded).run();
  return json({ recorded: true }, 201);
}

function isAdmin(env: Env, id: number): boolean {
  const configured = (env.ADMIN_TELEGRAM_IDS ?? '').split(',').map((v) => v.trim()).filter(Boolean);
  return configured.some((value) => /^\d{1,20}$/.test(value) && Number(value) === id);
}

async function writeAdminAudit(db: D1Database, actorId: number, action: string, targetType: string | null = null, targetId: string | null = null) {
  await db.prepare(`INSERT INTO admin_audit_logs (actor_user_id, action, target_type, target_id)
    VALUES (?1, ?2, ?3, ?4)`).bind(actorId, action, targetType, targetId).run();
}

async function adminMetrics(db: D1Database, actorId: number, days: number): Promise<Response> {
  const since = `-${days} days`;
  const [users, events, campaigns, referrals, fraud] = await Promise.all([
    db.prepare(`SELECT COUNT(*) AS total,
      SUM(CASE WHEN created_at >= datetime('now', ?1) THEN 1 ELSE 0 END) AS new_users
      FROM users`).bind(since).first<any>(),
    db.prepare(`SELECT event_name, COUNT(*) AS count FROM product_events
      WHERE occurred_at >= datetime('now', ?1) GROUP BY event_name ORDER BY count DESC`).bind(since).all<any>(),
    db.prepare(`SELECT c.id, c.title, COUNT(p.user_id) AS participants,
      SUM(CASE WHEN p.status IN ('qualified','rewarded') THEN 1 ELSE 0 END) AS qualified
      FROM campaigns c LEFT JOIN campaign_participants p ON p.campaign_id = c.id
      GROUP BY c.id ORDER BY participants DESC LIMIT 25`).all<any>(),
    db.prepare(`SELECT
      SUM(CASE WHEN kind = 'ref_verified' THEN 1 ELSE 0 END) AS verified,
      SUM(CASE WHEN kind = 'ref_day3' THEN 1 ELSE 0 END) AS retained_day3,
      SUM(CASE WHEN kind = 'ref_day7' THEN 1 ELSE 0 END) AS retained_day7
      FROM ledger WHERE created_at >= datetime('now', ?1)`).bind(since).first<any>(),
    db.prepare(`SELECT status, severity, COUNT(*) AS count FROM fraud_flags
      WHERE status IN ('open','reviewing') GROUP BY status, severity`).all<any>(),
  ]);
  await writeAdminAudit(db, actorId, 'growth_metrics.viewed', 'metrics', String(days));
  return json({ period_days: days, users: { total: users?.total ?? 0, new: users?.new_users ?? 0 },
    events: events.results, campaigns: campaigns.results,
    referral_funnel: { verified: referrals?.verified ?? 0, retained_day3: referrals?.retained_day3 ?? 0, retained_day7: referrals?.retained_day7 ?? 0 },
    fraud_queue: fraud.results });
}

async function adminFraudQueue(db: D1Database, actorId: number): Promise<Response> {
  const rows = await db.prepare(`SELECT f.id, f.user_id, f.reason_code, f.severity, f.status, f.created_at
    FROM fraud_flags f WHERE f.status IN ('open','reviewing') ORDER BY
    CASE f.severity WHEN 'high' THEN 0 WHEN 'review' THEN 1 ELSE 2 END, f.created_at ASC LIMIT 100`).all<any>();
  await writeAdminAudit(db, actorId, 'fraud_queue.viewed', 'fraud_flags', null);
  // Do not expose private details_json or account profile fields in the queue.
  return json(rows.results.map(({ user_id: _userId, ...row }) => row));
}

async function updateFraudFlag(db: D1Database, actorId: number, body: any): Promise<Response> {
  if (!Number.isSafeInteger(body?.id) || body.id <= 0 || !['reviewing','resolved','dismissed'].includes(body?.status)) {
    return json({ detail: 'Noto‘g‘ri fraud flag holati.' }, 400);
  }
  const existing = await db.prepare('SELECT id, status FROM fraud_flags WHERE id = ?1').bind(body.id).first<any>();
  if (!existing) return json({ detail: 'Fraud flag topilmadi.' }, 404);
  await db.prepare(`UPDATE fraud_flags SET status = ?1,
    resolved_at = CASE WHEN ?1 IN ('resolved','dismissed') THEN CURRENT_TIMESTAMP ELSE NULL END
    WHERE id = ?2`).bind(body.status, body.id).run();
  await writeAdminAudit(db, actorId, `fraud_flag.${body.status}`, 'fraud_flag', String(body.id));
  return json({ updated: true, id: body.id, status: body.status });
}

// Conservative, explainable fraud signals. They only create 'review' flags for a
// human operator; they never block, reward-reverse or punish an account.
const FRAUD_RULES = [
  {
    code: 'referral_burst',
    sql: `SELECT referred_by AS user_id, COUNT(*) AS invitees
      FROM users WHERE referred_by IS NOT NULL AND created_at >= datetime('now', '-1 day')
      GROUP BY referred_by HAVING COUNT(*) >= 10`,
    details: (row: any) => ({ invitees_24h: Number(row.invitees) }),
  },
  {
    code: 'inactive_invitee_cluster',
    sql: `SELECT u.referred_by AS user_id, COUNT(*) AS invitees,
      SUM(CASE WHEN NOT EXISTS (SELECT 1 FROM ledger l WHERE l.user_id = u.telegram_id) THEN 1 ELSE 0 END) AS inactive
      FROM users u WHERE u.referred_by IS NOT NULL AND u.created_at >= datetime('now', '-7 days')
      GROUP BY u.referred_by HAVING COUNT(*) >= 10 AND SUM(CASE WHEN NOT EXISTS
        (SELECT 1 FROM ledger l WHERE l.user_id = u.telegram_id) THEN 1 ELSE 0 END) * 10 >= COUNT(*) * 9`,
    details: (row: any) => ({ invitees_7d: Number(row.invitees), without_activity: Number(row.inactive) }),
  },
];

async function runFraudScan(db: D1Database, actorId: number): Promise<Response> {
  let created = 0;
  const rules: Record<string, number> = {};
  for (const rule of FRAUD_RULES) {
    const rows = await db.prepare(rule.sql).all<any>();
    rules[rule.code] = 0;
    for (const row of rows.results) {
      // Idempotent: one open/reviewing flag per account and rule at a time.
      const result = await db.prepare(`INSERT INTO fraud_flags (user_id, reason_code, severity, details_json)
        SELECT ?1, ?2, 'review', ?3 WHERE NOT EXISTS (SELECT 1 FROM fraud_flags
          WHERE user_id = ?1 AND reason_code = ?2 AND status IN ('open','reviewing'))`)
        .bind(row.user_id, rule.code, JSON.stringify(rule.details(row))).run();
      const changes = Number(result?.meta?.changes ?? 0);
      created += changes;
      rules[rule.code] += changes;
    }
  }
  await writeAdminAudit(db, actorId, 'fraud.scan', 'fraud_flags', null);
  return json({ created, rules });
}

// ---- Clans MVP (defaults pending owner approval; see docs/FEATURE_STATUS.md) ----
const CLAN_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // exactly 32 symbols; no 0/O/1/I
const CLAN_NAME = /^[\p{L}\p{N}_ -]{3,24}$/u;

function newInviteCode(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return Array.from(bytes, (b) => CLAN_ALPHABET[b % 32]).join('');
}

async function currentClan(db: D1Database, id: number) {
  return db.prepare(`SELECT c.id, c.name, c.invite_code, c.max_members, m.role, m.id AS ref
    FROM clan_members m JOIN clans c ON c.id = m.clan_id WHERE m.user_id = ?1`).bind(id).first<any>();
}

// PROPOSED weekly team mission (pending owner approval): progress only, no reward.
const CLAN_MISSION_TARGET = 20;

// Only activity from this week AND from the join date on counts, so changing clans carries nothing over.
async function clanMission(db: D1Database, clanId: number) {
  const kinds = Object.values(EGGS).map((e) => e.kind);
  const row = await db.prepare(`SELECT COUNT(*) AS n FROM clan_members m JOIN ledger l ON l.user_id = m.user_id
    WHERE m.clan_id = ?1 AND l.day >= ?2 AND l.day >= date(m.joined_at)
      AND l.kind IN (${kinds.map((_, i) => `?${i + 3}`).join(', ')})`)
    .bind(clanId, weekStart(), ...kinds).first<{ n: number }>();
  return { progress: row?.n ?? 0, target: CLAN_MISSION_TARGET };
}

// Weekly XP per clan. Hidden profiles are left out so a small clan cannot expose their score.
async function clanLeaderboard(db: D1Database, id: number) {
  const mine = (await currentClan(db, id))?.id;
  const { results } = await db.prepare(`SELECT c.id, c.name, SUM(l.xp) AS score,
      (SELECT COUNT(*) FROM clan_members x WHERE x.clan_id = c.id) AS members
    FROM clans c JOIN clan_members m ON m.clan_id = c.id
    JOIN users u ON u.telegram_id = m.user_id AND u.hidden = 0
    JOIN ledger l ON l.user_id = m.user_id AND l.day >= ?1 AND l.day >= date(m.joined_at)
    GROUP BY c.id HAVING score > 0 ORDER BY score DESC, c.id LIMIT 50`)
    .bind(weekStart()).all<{ id: number; name: string; score: number; members: number }>();
  return results.map((r, i) => ({ position: i + 1, name: r.name, score: r.score, members: r.members, mine: r.id === mine }));
}

// Members are shown by display name only; Telegram IDs never leave the server.
// `ref` is the membership primary key (not a Telegram ID), used only for owner moderation.
async function clanView(db: D1Database, id: number): Promise<Response> {
  const me = await currentClan(db, id);
  if (!me) return json({ clan: null });
  const rows = await db.prepare(`SELECT m.id AS ref, m.role, m.joined_at, u.first_name, u.username
    FROM clan_members m JOIN users u ON u.telegram_id = m.user_id
    WHERE m.clan_id = ?1 ORDER BY CASE m.role WHEN 'owner' THEN 0 ELSE 1 END, m.joined_at ASC`)
    .bind(me.id).all<any>();
  return json({
    clan: {
      name: me.name,
      role: me.role,
      max_members: me.max_members,
      member_count: rows.results.length,
      mission: await clanMission(db, me.id),
      invite_code: me.role === 'owner' ? me.invite_code : null,
      members: rows.results.map((m) => ({
        ref: m.ref, role: m.role, joined_at: m.joined_at,
        name: m.username ?? m.first_name, is_you: m.ref === me.ref,
      })),
    },
  });
}

async function createClan(db: D1Database, id: number, body: any): Promise<Response> {
  if (await currentClan(db, id)) return json({ detail: 'Siz allaqachon klandasiz.' }, 409);
  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  if (!CLAN_NAME.test(name)) return json({ detail: 'Klan nomi 3–24 belgi bo‘lishi kerak (harf, raqam, bo‘shliq, _ yoki -).' }, 400);
  if (await db.prepare('SELECT 1 AS x FROM clans WHERE name = ?1').bind(name).first()) {
    return json({ detail: 'Bu klan nomi band.' }, 409);
  }
  const code = newInviteCode();
  try {
    await db.batch([
      db.prepare('INSERT INTO clans (name, invite_code, created_by) VALUES (?1, ?2, ?3)').bind(name, code, id),
      db.prepare(`INSERT INTO clan_members (user_id, clan_id, role)
        VALUES (?1, (SELECT id FROM clans WHERE invite_code = ?2), 'owner')`).bind(id, code),
      db.prepare(`INSERT INTO clan_audit_logs (clan_id, actor_user_id, target_user_id, action)
        VALUES ((SELECT id FROM clans WHERE invite_code = ?1), ?2, ?2, 'created')`).bind(code, id),
    ]);
  } catch {
    // Not a name clash (checked above); report a generic failure rather than a wrong reason.
    return json({ detail: 'Klan yaratib bo‘lmadi. Qayta urinib ko‘ring.' }, 500);
  }
  return clanView(db, id);
}

async function joinClan(db: D1Database, id: number, body: any): Promise<Response> {
  if (await currentClan(db, id)) return json({ detail: 'Siz allaqachon klandasiz.' }, 409);
  const code = typeof body?.code === 'string' ? body.code.trim().toUpperCase() : '';
  if (!/^[A-Z2-9]{8}$/.test(code)) return json({ detail: 'Taklif kodi noto‘g‘ri.' }, 400);
  const clan = await db.prepare('SELECT id, max_members FROM clans WHERE invite_code = ?1').bind(code).first<any>();
  if (!clan) return json({ detail: 'Taklif kodi topilmadi.' }, 404);
  // Capacity and single-membership are checked inside the INSERT so concurrent joins cannot overfill.
  const results = await db.batch([
    db.prepare(`INSERT INTO clan_members (user_id, clan_id, role)
      SELECT ?1, ?2, 'member' WHERE NOT EXISTS (SELECT 1 FROM clan_members WHERE user_id = ?1)
        AND (SELECT COUNT(*) FROM clan_members WHERE clan_id = ?2) < ?3`)
      .bind(id, clan.id, clan.max_members),
    // SQLite changes() reads the immediately preceding INSERT inside this D1 batch.
    db.prepare(`INSERT INTO clan_audit_logs (clan_id, actor_user_id, target_user_id, action)
      SELECT ?1, ?2, ?2, 'joined' WHERE changes() > 0`).bind(clan.id, id),
  ]);
  if (!results[0]?.meta?.changes) return json({ detail: 'Klan to‘lgan yoki siz allaqachon a’zosiz.' }, 409);
  return clanView(db, id);
}

async function leaveClan(db: D1Database, id: number): Promise<Response> {
  const me = await currentClan(db, id);
  if (!me) return json({ detail: 'Siz klanda emassiz.' }, 409);
  if (me.role === 'owner') {
    const others = await db.prepare('SELECT COUNT(*) AS n FROM clan_members WHERE clan_id = ?1 AND user_id <> ?2')
      .bind(me.id, id).first<{ n: number }>();
    if ((others?.n ?? 0) > 0) return json({ detail: 'Egasi klandan chiqishdan oldin a’zolarni chiqarib yuborishi kerak.' }, 409);
    // One conditional statement (members cascade), so someone joining right now is never removed silently.
    const removed = await db.prepare(`DELETE FROM clans WHERE id = ?1
      AND NOT EXISTS (SELECT 1 FROM clan_members WHERE clan_id = ?1 AND user_id <> ?2)`).bind(me.id, id).run();
    if (!removed.meta.changes) return json({ detail: 'Klanga yangi a’zo qo‘shildi. Sahifani yangilang.' }, 409);
    return json({ clan: null });
  }
  // Audit only when a row was really removed, so repeated requests are not logged twice.
  await db.batch([
    db.prepare('DELETE FROM clan_members WHERE user_id = ?1 AND clan_id = ?2').bind(id, me.id),
    db.prepare(`INSERT INTO clan_audit_logs (clan_id, actor_user_id, target_user_id, action)
      SELECT ?1, ?2, ?2, 'left' WHERE changes() > 0`).bind(me.id, id),
  ]);
  return json({ clan: null });
}

async function kickClanMember(db: D1Database, id: number, body: any): Promise<Response> {
  const me = await currentClan(db, id);
  if (!me) return json({ detail: 'Siz klanda emassiz.' }, 409);
  if (me.role !== 'owner') return json({ detail: 'Faqat klan egasi a’zolarni chiqarishi mumkin.' }, 403);
  if (!Number.isSafeInteger(body?.ref) || body.ref <= 0) return json({ detail: 'A’zo ID noto‘g‘ri.' }, 400);
  const target = await db.prepare('SELECT user_id, role FROM clan_members WHERE id = ?1 AND clan_id = ?2')
    .bind(body.ref, me.id).first<any>();
  if (!target) return json({ detail: 'A’zo topilmadi.' }, 404);
  if (target.user_id === id || target.role === 'owner') return json({ detail: 'Egani chiqarib yuborib bo‘lmaydi.' }, 400);
  await db.batch([
    db.prepare('DELETE FROM clan_members WHERE id = ?1 AND clan_id = ?2').bind(body.ref, me.id),
    db.prepare(`INSERT INTO clan_audit_logs (clan_id, actor_user_id, target_user_id, action)
      SELECT ?1, ?2, ?3, 'kicked' WHERE changes() > 0`).bind(me.id, id, target.user_id),
  ]);
  return clanView(db, id);
}

// Owner-only. Shows display names, never Telegram IDs, and the latest 50 events.
async function clanAudit(db: D1Database, id: number): Promise<Response> {
  const me = await currentClan(db, id);
  if (!me) return json({ detail: 'Siz klanda emassiz.' }, 409);
  if (me.role !== 'owner') return json({ detail: 'Faqat klan egasi jurnalni ko‘ra oladi.' }, 403);
  const rows = await db.prepare(`SELECT a.action, a.created_at,
      COALESCE(ua.username, ua.first_name) AS actor, COALESCE(ut.username, ut.first_name) AS target
    FROM clan_audit_logs a
    JOIN users ua ON ua.telegram_id = a.actor_user_id
    LEFT JOIN users ut ON ut.telegram_id = a.target_user_id
    WHERE a.clan_id = ?1 ORDER BY a.id DESC LIMIT 50`).bind(me.id).all<any>();
  return json({ events: rows.results });
}

/** Early governance is one-verified-Telegram-account/one-vote. It is consultative only. */
async function governanceList(db: D1Database, userId: number): Promise<Response> {
  const rows = await db.prepare(`SELECT p.id, p.title, p.description, p.category, p.status,
      p.created_at, p.voting_starts_at, p.voting_ends_at,
      CASE WHEN u.hidden = 1 AND p.created_by <> ?1 THEN 'Yashirin foydalanuvchi' ELSE COALESCE(u.username, u.first_name) END AS author,
      COALESCE(p.status = 'voting' AND p.voting_ends_at > CURRENT_TIMESTAMP, 0) AS is_open,
      (SELECT COUNT(*) FROM governance_votes v WHERE v.proposal_id = p.id AND v.choice = 'for') AS votes_for,
      (SELECT COUNT(*) FROM governance_votes v WHERE v.proposal_id = p.id AND v.choice = 'against') AS votes_against,
      (SELECT COUNT(*) FROM governance_votes v WHERE v.proposal_id = p.id AND v.choice = 'abstain') AS votes_abstain,
      (SELECT choice FROM governance_votes v WHERE v.proposal_id = p.id AND v.user_id = ?1) AS my_vote
    FROM governance_proposals p JOIN users u ON u.telegram_id = p.created_by
    WHERE p.status <> 'cancelled' ORDER BY CASE p.status WHEN 'voting' THEN 0 WHEN 'discussion' THEN 1 ELSE 2 END, p.created_at DESC LIMIT 50`)
    .bind(userId).all<any>();
  return json({ proposals: rows.results, model: 'one_telegram_account_one_vote', binding: 'consultative_offchain_only' });
}

async function createGovernanceProposal(db: D1Database, userId: number, body: any): Promise<Response> {
  const title = typeof body?.title === 'string' ? body.title.trim() : '';
  const description = typeof body?.description === 'string' ? body.description.trim() : '';
  const category = body?.category;
  if (title.length < 8 || title.length > 100 || description.length < 30 || description.length > 2000 ||
      !['product', 'community', 'ecosystem', 'treasury_policy'].includes(category)) {
    return json({ detail: 'Sarlavha 8–100, izoh 30–2000 belgi bo‘lsin; bo‘limni to‘g‘ri tanlang.' }, 400);
  }
  const inserted = await db.prepare(`INSERT INTO governance_proposals (title, description, category, created_by)
    SELECT ?1, ?2, ?3, ?4 WHERE NOT EXISTS (
      SELECT 1 FROM governance_proposals WHERE created_by = ?4 AND created_at >= datetime('now', '-1 day')
    )`).bind(title, description, category, userId).run();
  if (!(inserted.meta.changes ?? 0)) return json({ detail: 'Yangi taklif yuborishdan oldin 24 soat kuting.' }, 429);
  return json({ id: inserted.meta.last_row_id, status: 'discussion', message: 'Taklif muhokamaga yuborildi. Ovoz berish admin tekshiruvidan keyin ochiladi.' }, 201);
}

async function voteGovernance(db: D1Database, userId: number, body: any): Promise<Response> {
  if (!Number.isSafeInteger(body?.proposal_id) || body.proposal_id <= 0 || !['for', 'against', 'abstain'].includes(body?.choice))
    return json({ detail: 'Taklif yoki ovoz tanlovi noto‘g‘ri.' }, 400);
  const result = await db.prepare(`INSERT OR IGNORE INTO governance_votes (proposal_id, user_id, choice)
    SELECT id, ?2, ?3 FROM governance_proposals
    WHERE id = ?1 AND status = 'voting' AND voting_ends_at > CURRENT_TIMESTAMP`)
    .bind(body.proposal_id, userId, body.choice).run();
  if ((result.meta.changes ?? 0) > 0) return json({ success: true, choice: body.choice });
  const proposal = await db.prepare('SELECT status, (voting_ends_at > CURRENT_TIMESTAMP) AS is_open FROM governance_proposals WHERE id = ?1')
    .bind(body.proposal_id).first<any>();
  if (!proposal) return json({ detail: 'Taklif topilmadi.' }, 404);
  if (proposal.status !== 'voting' || proposal.is_open !== 1)
    return json({ detail: 'Bu taklifda ovoz berish ochiq emas.' }, 409);
  return json({ detail: 'Siz bu taklifga allaqachon ovoz bergansiz.' }, 409);
}

async function moderateGovernance(db: D1Database, adminId: number, body: any, action: 'open' | 'close'): Promise<Response> {
  if (!Number.isSafeInteger(body?.proposal_id) || body.proposal_id <= 0) return json({ detail: 'Taklif ID noto‘g‘ri.' }, 400);
  const statement = action === 'open'
    ? db.prepare(`UPDATE governance_proposals SET status = 'voting', voting_starts_at = CURRENT_TIMESTAMP,
        voting_ends_at = datetime('now', '+7 days') WHERE id = ?1 AND status = 'discussion'`).bind(body.proposal_id)
    : db.prepare(`UPDATE governance_proposals SET status = 'closed', closed_at = CURRENT_TIMESTAMP
        WHERE id = ?1 AND status = 'voting'`).bind(body.proposal_id);
  const results = await db.batch([statement, db.prepare(`INSERT INTO admin_audit_logs (actor_user_id, action, target_type, target_id)
    SELECT ?1, ?2, 'governance_proposal', ?3 WHERE changes() > 0`)
    .bind(adminId, `governance_${action}`, String(body.proposal_id))]);
  if (!(results[0]?.meta?.changes ?? 0)) return json({ detail: 'Taklif topilmadi yoki bu holatda o‘zgartirib bo‘lmaydi.' }, 409);
  return json({ success: true, proposal_id: body.proposal_id, status: action === 'open' ? 'voting' : 'closed' });
}

// Boss rewards. Thresholds are cumulative taps per UTC day.
const BOSSES = [{ at: 50, gold: 20 }, { at: 200, gold: 50 }, { at: 500, gold: 100 }, { at: 1000, gold: 200 }];
const TAPS_PER_SECOND = 10;

/** The client reports today's total; the server only believes what was humanly possible since the egg opened. */
async function syncBoss(db: D1Database, id: number, body: any): Promise<Response> {
  const total = body?.taps;
  if (!Number.isSafeInteger(total) || total < 0) return json({ detail: 'Tap soni noto‘g‘ri.' }, 400);
  const day = today();
  const egg = await db.prepare('SELECT created_at FROM ledger WHERE idem_key = ?1').bind(`egg:${id}:${day}`).first<{ created_at: string }>();
  if (!egg) return json({ detail: 'Avval bugungi tuxumni oching.' }, 400);
  const seconds = Math.min(600, Math.max(0, (Date.now() - instant(egg.created_at)) / 1000) + 2);
  const allowed = Math.min(total, BOSSES[BOSSES.length - 1].at, Math.floor(seconds * TAPS_PER_SECOND));
  await db.prepare(`INSERT INTO boss_progress (user_id, day, taps) VALUES (?1, ?2, ?3)
    ON CONFLICT(user_id, day) DO UPDATE SET taps = excluded.taps WHERE excluded.taps > taps`).bind(id, day, allowed).run();
  const results = await db.batch(BOSSES.map((b, i) => db.prepare(`INSERT OR IGNORE INTO ledger (user_id, idem_key, kind, gold, day)
    SELECT user_id, ?3, 'boss', ?4, day FROM boss_progress WHERE user_id = ?1 AND day = ?2 AND taps >= ?5`)
    .bind(id, day, `boss:${i}:${id}:${day}`, b.gold, b.at)));
  const reward = BOSSES.reduce((sum, b, i) => sum + (results[i]?.meta?.changes ? b.gold : 0), 0);
  const row = await db.prepare('SELECT taps FROM boss_progress WHERE user_id = ?1 AND day = ?2').bind(id, day).first<{ taps: number }>();
  return json({ taps: row?.taps ?? 0, reward });
}

async function api(request: Request, env: Env, url: URL): Promise<Response> {
  const auth = await authenticate(request, env);
  if (!auth) return json({ detail: 'Ilovani Telegram bot orqali oching.' }, 401);
  const db = env.DB;
  const id = auth.user.id;
  await ensureUser(db, auth);
  const route = `${request.method} ${url.pathname}`;
  const profile = () => getProfile(db, id, env);

  if (route.startsWith('GET /api/admin/') || route === 'POST /api/admin/fraud/update' || route === 'POST /api/admin/fraud/scan' || route === 'POST /api/admin/governance/open' || route === 'POST /api/admin/governance/close' || route === 'POST /api/admin/broadcast') {
    if (!isAdmin(env, id)) return json({ detail: 'Admin huquqi talab qilinadi.' }, 403);
    if (route === 'GET /api/admin/broadcast') return json(await broadcastStatus(db));
    if (route === 'POST /api/admin/broadcast') {
      const result = await createBroadcast(db, ((await request.json().catch(() => null)) as { text?: unknown } | null)?.text);
      if (result !== 'ok') return json({ detail: result === 'busy' ? 'Oldingi xabar hali yuborilmoqda.' : 'Xabar 1–3500 belgi bo‘lsin.' }, result === 'busy' ? 409 : 400);
      await writeAdminAudit(db, id, 'broadcast.created', 'broadcast', null);
      return json({ ok: true });
    }
    if (route === 'POST /api/admin/fraud/scan') return runFraudScan(db, id);
    if (route === 'POST /api/admin/governance/open') return moderateGovernance(db, id, await request.json().catch(() => null), 'open');
    if (route === 'POST /api/admin/governance/close') return moderateGovernance(db, id, await request.json().catch(() => null), 'close');
    if (route === 'GET /api/admin/metrics') {
      const rawDays = Number(url.searchParams.get('days') ?? '7');
      if (![7, 30, 90].includes(rawDays)) return json({ detail: 'Davr 7, 30 yoki 90 kun bo‘lishi kerak.' }, 400);
      return adminMetrics(db, id, rawDays);
    }
    if (route === 'GET /api/admin/fraud') return adminFraudQueue(db, id);
    if (route === 'POST /api/admin/fraud/update') {
      const body = await request.json().catch(() => null);
      return updateFraudFlag(db, id, body);
    }
    return json({ detail: 'Not found' }, 404);
  }

  if (route === 'GET /api/me') return json(await profile());
  if (route === 'POST /api/coins') {
    const body = await request.json().catch(() => null);
    // Another request saved the wallet first: run once more on the fresh copy instead of failing the sync.
    const wallet = await syncCoins(db, id, body) ?? await syncCoins(db, id, body);
    return wallet ? json(wallet) : json({ detail: 'Qayta urinib ko‘ring.' }, 409);
  }
  if (route === 'POST /api/coins/send') return json(await sendCoins(db, id, await request.json().catch(() => null)));
  if (route === 'POST /api/coins/game') {
    // Fon sinxronlash hamyonni bir vaqtda saqlasa, yana bir marta urinadi.
    const body = await request.json().catch(() => null);
    const result = await playGame(db, id, body) ?? await playGame(db, id, body);
    return result ? json(result) : json({ detail: 'Qayta urinib ko‘ring.' }, 409);
  }
  if (route === 'POST /api/countries') {
    const body: any = await request.json().catch(() => null);
    return json({ status: await createCountry(db, id, body?.name) });
  }
  if (route === 'GET /api/coins/war') return json(await clanWar(db));
  if (route === 'POST /api/coins/join') {
    const body: any = await request.json().catch(() => null);
    return json({ status: await joinReward(db, id, body?.chat, env.TELEGRAM_BOT_TOKEN) });
  }
  if (route === 'GET /api/coins/league') {
    const q = new URL(request.url).searchParams.get('l');
    const board = await leagueBoard(db, id, q === null ? -1 : Number(q));
    const asked = Number(new URL(request.url).searchParams.get('c')) || 0;
    const [invite] = asked ? await named(db, [{ code: `X${asked}` }]) : [];
    const link = board.country?.startsWith('X') ? await referralLinkFor(env, id) : null;
    const [own] = board.country ? await named(db, [{ code: board.country as string }]) : [];
    return json({ ...board, ownName: own?.name ?? null, invite: invite?.name ? invite : null,
      countryLink: link ? `${link}_d${board.country!.slice(1)}` : null });
  }
  if (route === 'POST /api/coins/chest') {
    const body: any = await request.json().catch(() => null);
    const state = await clanChest(db, id, body?.tier);
    return state ? json(state) : json({ detail: 'Qayta urinib ko‘ring.' }, 409);
  }
  if (route === 'POST /api/boss/sync') return syncBoss(db, id, await request.json().catch(() => null));
  if (route === 'GET /api/governance/proposals') return governanceList(db, id);
  if (route === 'POST /api/governance/proposals') return createGovernanceProposal(db, id, await request.json().catch(() => null));
  if (route === 'POST /api/governance/vote') return voteGovernance(db, id, await request.json().catch(() => null));
  if (route === 'GET /api/referrals/funnel') return json(await referralFunnel(db, id));
  if (route === 'GET /api/campaigns') return json(await listCampaigns(db, id));
  if (route === 'GET /api/campaigns/detail') {
    const campaignId = url.searchParams.get('id') ?? '';
    if (!/^[a-zA-Z0-9_-]{1,64}$/.test(campaignId)) return json({ detail: 'Kampaniya ID noto‘g‘ri.' }, 400);
    const campaign = await getCampaign(db, id, campaignId);
    return campaign ? json(campaign) : json({ detail: 'Faol kampaniya topilmadi.' }, 404);
  }
  if (route === 'POST /api/campaigns/join') {
    const body = await request.json().catch(() => null) as { id?: unknown } | null;
    if (typeof body?.id !== 'string' || !/^[a-zA-Z0-9_-]{1,64}$/.test(body.id)) return json({ detail: 'Kampaniya ID noto‘g‘ri.' }, 400);
    return joinCampaign(db, id, body.id);
  }
  // Dark invite card with a button, shared through Telegram's own dialog.
  if (route === 'POST /api/share/prepare') {
    const link = await referralLinkFor(env, id), token = env.TELEGRAM_BOT_TOKEN?.trim()
    if (!link || !token) return json({ detail: 'Referal havolasi hali sozlanmagan.' }, 503)
    const lang = ((await request.json().catch(() => null)) as { lang?: unknown } | null)?.lang
    const copy = SHARE_COPY[lang === 'uz' || lang === 'ru' ? lang : 'en']
    const esc = (v: string) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
    // Bold title, emoji lines, and the link itself as the tappable call to action.
    const caption = `<b>🥚🔥 GOLDEN EGG</b>\n\n${copy.lines.join('\n')}\n\n👇 <a href="${esc(link)}">${esc(copy.cta)}</a>`
    const photo = `${url.origin}/share-card.jpg`
    const res = await fetch(`https://api.telegram.org/bot${token}/savePreparedInlineMessage`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        user_id: id, allow_user_chats: true, allow_group_chats: true, allow_channel_chats: true,
        result: { type: 'photo', id: 'invite', photo_url: photo, thumbnail_url: photo, photo_width: 1080, photo_height: 1080, caption, parse_mode: 'HTML',
          reply_markup: { inline_keyboard: [[{ text: copy.button, url: link }]] } },
      }),
    })
    const data = await res.json() as { ok?: boolean; result?: { id?: string }; description?: string }
    if (!data.ok) { console.error('share card:', data.description); return json({ detail: 'Kartani tayyorlab bo‘lmadi.' }, 502) }
    return json({ id: data.result?.id })
  }
  if (route === 'POST /api/events') {
    const body = await request.json().catch(() => null);
    return recordProductEvent(db, id, body);
  }
  if (route === 'GET /api/tasks') return json(await listTasks(db, id));
  if (route === 'GET /api/leaderboard') {
    const type = url.searchParams.get('type') ?? 'weekly';
    if (!['global', 'weekly', 'monthly', 'referral', 'games'].includes(type)) return json({ detail: 'Noto‘g‘ri reyting turi.' }, 400);
    return json(await leaderboard(db, id, type, Math.min(300, Number(env.LEADERBOARD_CACHE_SECONDS) || 0)));
  }
  if (route === 'GET /api/eggs') return json(await listEggs(db, id));
  if (route === 'GET /api/achievements') return json(await listAchievements(db, id));
  if (route === 'POST /api/achievements/claim') {
    const body = await request.json().catch(() => null) as { id?: unknown } | null;
    if (typeof body?.id !== 'string' || !Object.hasOwn(ACHIEVEMENTS, body.id)) return json({ detail: 'Yutuq topilmadi.' }, 400);
    return claimAchievement(db, id, body.id as AchievementId);
  }
  if (route === 'POST /api/game/open-egg') {
    const body = await request.json().catch(() => null) as { type?: unknown } | null;
    const type = body?.type ?? 'bronze';
    if (typeof type !== 'string' || !Object.hasOwn(EGGS, type)) return json({ detail: 'Tuxum turi topilmadi.' }, 400);
    const egg = (await listEggs(db, id)).find((e) => e.id === type)!;
    if (!egg.unlocked) return json({ detail: `Bu tuxum hali yopiq: ${egg.need}.` }, 403);
    if (!(await openEgg(db, id, type as EggType))) return json({ detail: 'Bugungi bepul tuxum allaqachon ochilgan. Ertaga qayta urinib ko‘ring.' }, 409);
    return json({ reward: { gold: egg.gold, xp: egg.xp }, profile: await profile() });
  }
  if (route === 'POST /api/tasks/claim') {
    const body = await request.json().catch(() => null) as { id?: unknown } | null;
    if (typeof body?.id !== 'string' || !Object.hasOwn(TASKS, body.id)) return json({ detail: 'Vazifa topilmadi.' }, 400);
    return claimTask(db, id, body.id as TaskId, env);
  }
  if (route === 'GET /api/echo') return json(await echoStatus(db, id));
  if (route === 'POST /api/echo/find') return echoFind(db, id);
  if (route === 'GET /api/clan/leaderboard') return json(await clanLeaderboard(db, id));
  if (route === 'GET /api/clan') return clanView(db, id);
  if (route === 'GET /api/clan/audit') return clanAudit(db, id);
  if (route === 'POST /api/clan/create') return createClan(db, id, await request.json().catch(() => null));
  if (route === 'POST /api/clan/join') return joinClan(db, id, await request.json().catch(() => null));
  if (route === 'POST /api/clan/leave') return leaveClan(db, id);
  if (route === 'POST /api/clan/kick') return kickClanMember(db, id, await request.json().catch(() => null));
  if (route === 'POST /api/contact') return setContact(db, id, await request.json().catch(() => null));
  if (route === 'POST /api/support') {
    const r = await sendSupport(db, env.TELEGRAM_BOT_TOKEN, auth.user, await request.json().catch(() => null));
    return json(r.detail ? { detail: r.detail } : { ok: true }, r.status);
  }
  if (route === 'POST /api/settings') {
    const body = await request.json().catch(() => null) as { hidden?: unknown } | null;
    if (typeof body?.hidden !== 'boolean') return json({ detail: 'Noto‘g‘ri so‘rov.' }, 400);
    await db.prepare('UPDATE users SET hidden = ? WHERE telegram_id = ?').bind(body.hidden ? 1 : 0, id).run();
    boards.delete(db);
    return json(await profile());
  }
  return json({ detail: 'Not found' }, 404);
}

const app = {
  async scheduled(event: unknown, env: Env): Promise<void> {
    if (await sendBroadcast(env)) return;
    const hour = new Date((event as { scheduledTime?: number } | null)?.scheduledTime ?? Date.UTC(2000, 0, 1, 4)).getUTCHours();
    if (hour >= 4 && hour <= 6) await sendReminders(env, EGG_KINDS, today());
  },
  // Errors and slow requests go to Workers Logs. No user data: method, path, status, time.
  async fetch(request: Request, env: Env): Promise<Response> {
    const start = Date.now(), path = new URL(request.url).pathname
    const log = (status: number, error?: string) => console.log(JSON.stringify({ method: request.method, path, status, ms: Date.now() - start, error }))
    try {
      const response = await app.handle(request, env)
      if (response.status >= 500 || Date.now() - start > 1000) log(response.status)
      return response
    } catch (e) {
      log(500, String(e))
      return json({ detail: 'Qayta urinib ko‘ring.' }, 500)
    }
  },
  async handle(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === '/health' && request.method === 'GET') {
      return json({ status: 'ok', timestamp: new Date().toISOString() });
    }
    if (url.pathname === '/tonconnect-manifest.json' && request.method === 'GET') {
      return new Response(JSON.stringify({ url: url.origin, name: 'GOLDEN EGG', iconUrl: `${url.origin}/icon-180.png` }),
        { headers: { 'content-type': 'application/json', 'access-control-allow-origin': '*' } })
    }
    if (url.pathname === '/api/config' && request.method === 'GET') {
      return json({ brand: 'GOLDEN EGG', powered_by: 'XKM', blockchain: 'TON', target_total_supply: 500000000, jetton_master_address: null, token_status: 'not_deployed_or_verified', economy: { GOLD: 'virtual_only', XP: 'progression_only', XKM: 'on_chain_token_placeholder' } });
    }
    if (url.pathname === '/setup' && request.method === 'GET') return setup(url.origin, env);
    if (url.pathname === '/telegram/webhook' && request.method === 'POST') {
      return botWebhook(request, {
        TELEGRAM_WEBHOOK_SECRET: await webhookSecret(env),
        MINI_APP_URL: env.MINI_APP_URL || url.origin,
        TELEGRAM_BOT_TOKEN: env.TELEGRAM_BOT_TOKEN?.trim(),
        stats: async (uid) => {
          await ensureSchema(env.DB);
          return getProfile(env.DB, uid).catch(() => null);
        },
        remind: async (uid, on, lang) => {
          await ensureSchema(env.DB);
          await setReminder(env.DB, uid, on, lang);
        },
        inviteLink: (uid) => referralLinkFor(env, uid),
        // Telegram signs the webhook with our secret, so this /start code can be trusted.
        register: async (user, startParam) => {
          await ensureSchema(env.DB);
          await ensureUser(env.DB, { user, startParam } as Verified);
        },
        top: async (uid) => {
          await ensureSchema(env.DB);
          return leaderboard(env.DB, uid, 'weekly');
        },
      });
    }
    // API paths must never fall through to the SPA document.
    if (url.pathname.startsWith('/api/')) {
      try {
        await ensureSchema(env.DB);
        if (request.method === 'GET' && url.pathname.startsWith('/api/story/')) {
          const card = await env.DB.prepare('SELECT img FROM story_cards WHERE token = ?1').bind(url.pathname.slice(11, -4)).first<{ img: ArrayBuffer }>();
          return card ? new Response(new Uint8Array(card.img), { headers: { 'content-type': 'image/jpeg' } }) : json({ detail: 'Not found' }, 404);
        }
        return await api(request, env, url);
      } catch (error) {
        console.error(error);
        return json({ detail: 'Server xatosi. Qayta urinib ko‘ring.' }, 503);
      }
    }
    return env.ASSETS.fetch(request);
  },
};

export default app;
