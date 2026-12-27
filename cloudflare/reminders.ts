// Once a day, tell players who have not opened today's egg. Sent in small batches by a cron
// trigger, to stay inside the Workers Free limit of 50 outgoing requests per run.
const BATCH = 40;

export const REMINDER_TABLES = [
  // off: 0 = on, 1 = the player turned it off, 2 = Telegram cannot reach the player.
  'CREATE TABLE IF NOT EXISTS reminders (user_id INTEGER PRIMARY KEY, last_day TEXT, off INTEGER NOT NULL DEFAULT 0, lang TEXT)',
  'CREATE TABLE IF NOT EXISTS app_config (key TEXT PRIMARY KEY, value TEXT NOT NULL)',
];

const TEXT: Record<string, [string, string]> = {
  uz: ['Bugungi bepul tuxumingiz tayyor! Kirib oching va mukofotingizni oling.\n\nEslatmani o‘chirish: /stop', 'Tuxumni ochish'],
  ru: ['Сегодняшнее бесплатное яйцо ждёт! Открой его и забери награду.\n\nОтключить напоминания: /stop', 'Открыть яйцо'],
  en: ['Today’s free egg is ready! Open it and collect your reward.\n\nTurn reminders off: /stop', 'Open the egg'],
};

/** `on` = true/false is the player's own choice; null (any /start) only revives an unreachable chat. */
export async function setReminder(db: D1Database, id: number, on: boolean | null, lang: string) {
  const off = on === false ? 1 : 0;
  await db.prepare(`INSERT INTO reminders (user_id, off, lang) VALUES (?1, ?2, ?3)
    ON CONFLICT(user_id) DO UPDATE SET lang = ?3, off = CASE WHEN ?4 = 1 OR off = 2 THEN ?2 ELSE off END`)
    .bind(id, off, lang, on === null ? 0 : 1).run();
}

export async function sendReminders(env: { DB: D1Database; TELEGRAM_BOT_TOKEN?: string; MINI_APP_URL?: string }, eggKinds: string, day: string) {
  const token = env.TELEGRAM_BOT_TOKEN?.trim();
  if (!token) return;
  const db = env.DB;
  await db.batch(REMINDER_TABLES.map((sql) => db.prepare(sql)));
  const { results } = await db.prepare(`SELECT u.telegram_id AS id, r.lang AS lang FROM users u
    LEFT JOIN reminders r ON r.user_id = u.telegram_id
    WHERE COALESCE(r.off, 0) = 0 AND r.last_day IS NOT ?1
      AND NOT EXISTS (SELECT 1 FROM ledger l WHERE l.user_id = u.telegram_id AND l.day = ?1 AND l.kind IN ${eggKinds})
    LIMIT ${BATCH}`).bind(day).all<{ id: number; lang: string | null }>();
  if (!results.length) return;
  // /setup remembers the Worker address, because a cron run has no request to read it from.
  const saved = await db.prepare("SELECT value FROM app_config WHERE key = 'origin'").first<{ value: string }>();
  const url = env.MINI_APP_URL || saved?.value;
  const sent: number[] = [], unreachable: number[] = [];
  for (const { id, lang } of results) {
    const [text, label] = TEXT[lang ?? 'uz'] ?? TEXT.en;
    const button = !url ? null : url.startsWith('https://t.me/') ? { text: label, url } : { text: label, web_app: { url } };
    try {
      const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ chat_id: id, text, ...(button ? { reply_markup: { inline_keyboard: [[button]] } } : {}) }),
      });
      if (res.ok) { sent.push(id); continue; }
      const reason = (await res.json().catch(() => null) as { description?: string } | null)?.description ?? '';
      if (res.status === 403 || /chat not found|user is deactivated/i.test(reason)) unreachable.push(id);
      // Rate limit or a server fault: stop, the next run picks these players up again.
      else { console.error('reminder', res.status, reason); break; }
    } catch (error) { console.error('reminder', error); break; }
  }
  // One statement per group, whatever the batch size.
  const mark = (ids: number[], off: number) => db.prepare(`INSERT INTO reminders (user_id, last_day, off)
    SELECT value, ?1, ?3 FROM json_each(?2) WHERE true
    ON CONFLICT(user_id) DO UPDATE SET last_day = ?1, off = ?3`).bind(day, JSON.stringify(ids), off).run();
  if (sent.length) await mark(sent, 0);
  if (unreachable.length) await mark(unreachable, 2);
}
