// Admin announcement to every player. The cron sends it in small batches (Workers Free: 50 outgoing requests per run).
const BATCH = 40;
const TABLE = 'CREATE TABLE IF NOT EXISTS broadcasts (id INTEGER PRIMARY KEY AUTOINCREMENT, text TEXT NOT NULL, cursor INTEGER NOT NULL DEFAULT 0, sent INTEGER NOT NULL DEFAULT 0, failed INTEGER NOT NULL DEFAULT 0, done INTEGER NOT NULL DEFAULT 0)';
const ready = (db: D1Database) => db.batch([TABLE, 'CREATE TABLE IF NOT EXISTS reminders (user_id INTEGER PRIMARY KEY, last_day TEXT, off INTEGER NOT NULL DEFAULT 0, lang TEXT)'].map((s) => db.prepare(s)));

export async function broadcastStatus(db: D1Database) {
  await ready(db);
  return await db.prepare('SELECT id, sent, failed, done FROM broadcasts ORDER BY id DESC LIMIT 1').first();
}

export async function createBroadcast(db: D1Database, raw: unknown): Promise<'ok' | 'bad' | 'busy'> {
  const text = typeof raw === 'string' ? raw.trim() : '';
  if (!text || text.length > 3500) return 'bad';
  await ready(db);
  const made = await db.prepare('INSERT INTO broadcasts (text) SELECT ?1 WHERE NOT EXISTS (SELECT 1 FROM broadcasts WHERE done = 0)').bind(text).run();
  return made.meta.changes ? 'ok' : 'busy';
}

/** Returns true while an announcement is being sent, so reminders wait for the next run. */
export async function sendBroadcast(env: { DB: D1Database; TELEGRAM_BOT_TOKEN?: string }): Promise<boolean> {
  const token = env.TELEGRAM_BOT_TOKEN?.trim();
  if (!token) return false;
  const db = env.DB;
  await ready(db);
  const job = await db.prepare('SELECT id, text, cursor FROM broadcasts WHERE done = 0 LIMIT 1').first<{ id: number; text: string; cursor: number }>();
  if (!job) return false;
  // Announcements go to everyone; only unreachable chats (off = 2) are skipped.
  const { results } = await db.prepare(`SELECT p.id AS id FROM (SELECT telegram_id AS id FROM users UNION SELECT user_id FROM reminders) p
    LEFT JOIN reminders r ON r.user_id = p.id WHERE p.id > ?1 AND COALESCE(r.off, 0) != 2 ORDER BY p.id LIMIT ${BATCH}`).bind(job.cursor).all<{ id: number }>();
  let cursor = job.cursor, sent = 0, failed = 0, stopped = false;
  for (const { id } of results) {
    try {
      const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ chat_id: id, text: job.text }),
      });
      // Rate limit or server fault: keep the cursor, the next run retries this player.
      if (res.status === 429 || res.status >= 500) { stopped = true; break; }
      if (res.ok) sent++; else failed++;
      cursor = id;
    } catch { stopped = true; break; }
  }
  const done = !stopped && results.length < BATCH ? 1 : 0;
  await db.prepare('UPDATE broadcasts SET cursor = ?2, sent = sent + ?3, failed = failed + ?4, done = ?5 WHERE id = ?1').bind(job.id, cursor, sent, failed, done).run();
  return true;
}
