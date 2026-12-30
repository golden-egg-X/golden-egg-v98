// Qo'lda bajariladigan qadamlarsiz sozlash: jadvallar va Telegram webhook.
import { SCHEMA } from './schema.ts';
import { commandList } from './bot.ts';

// Faqat natija eslab qolinadi: Workers'da bir so'rovning promise'ini boshqasi kuta olmaydi.
const ready = new WeakSet<object>();

/** Jadvallarni yo'q bo'lsa yaratadi (har bir baza uchun bir marta). */
// Columns added after launch. Checked on the first request of each instance, so the app works even before `migrate` has run.
const ADDED_COLUMNS: [table: string, column: string, type: string][] = [['users', 'contact_username', 'TEXT']];

export async function ensureSchema(db: D1Database): Promise<void> {
  if (ready.has(db)) return;
  await db.batch(SCHEMA.map((sql) => db.prepare(sql)));
  for (const [table, column, type] of ADDED_COLUMNS) {
    const { results } = await db.prepare(`SELECT name FROM pragma_table_info('${table}') WHERE name = ?1`).bind(column).all();
    if (results.length) continue;
    try {
      await db.prepare(`ALTER TABLE ${table} ADD COLUMN ${column} ${type}`).run();
    } catch (e) {
      // Two instances may start at the same moment: the second one finds the column already there.
      if (!/duplicate column/i.test(String(e))) throw e;
    }
  }
  ready.add(db);
}

/** Alohida secret berilmagan bo'lsa, bot tokenidan hosil qilinadi. */
export async function webhookSecret(env: { TELEGRAM_BOT_TOKEN?: string; TELEGRAM_WEBHOOK_SECRET?: string }) {
  if (env.TELEGRAM_WEBHOOK_SECRET) return env.TELEGRAM_WEBHOOK_SECRET;
  if (!env.TELEGRAM_BOT_TOKEN) return undefined;
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`webhook:${env.TELEGRAM_BOT_TOKEN}`));
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

const text = (body: string, status = 200) =>
  new Response(body, { status, headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' } });

/** GET /setup: botni shu Worker manziliga ulaydi. Faqat o'z manzilimizni yozadi. */
export async function setup(origin: string, env: { DB: D1Database; TELEGRAM_BOT_TOKEN?: string; TELEGRAM_WEBHOOK_SECRET?: string; MINI_APP_URL?: string; ADMIN_TELEGRAM_IDS?: string }) {
  const token = env.TELEGRAM_BOT_TOKEN?.trim();
  if (!token) {
    // A name typed with spaces or lower case is a different variable; name the cause, never a value.
    const misnamed = Object.keys(env).some((k) => k !== 'TELEGRAM_BOT_TOKEN' && k.trim().toUpperCase() === 'TELEGRAM_BOT_TOKEN');
    return text(`XATO: TELEGRAM_BOT_TOKEN yo‘q. Cloudflare: Worker → Settings → Variables and Secrets → Secret qo‘shing, keyin Deploy bosing.${misnamed ? '\nNomida bo‘sh joy yoki kichik harf bor: aynan TELEGRAM_BOT_TOKEN deb qayta qo‘shing.' : ''}`, 500);
  }
  try {
    await ensureSchema(env.DB);
  } catch {
    return text('XATO: Bazaga ulanib bo‘lmadi. D1 binding nomi DB ekanini tekshiring.', 500);
  }
  // Daily reminders need this address for their "open" button.
  await env.DB.prepare("INSERT INTO app_config (key, value) VALUES ('origin', ?1) ON CONFLICT(key) DO UPDATE SET value = ?1").bind(origin).run();
  const call = async (method: string, body: object) => {
    try {
      const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body),
      });
      return await res.json() as { ok: boolean; description?: string };
    } catch {
      return { ok: false, description: 'Telegram bilan bog‘lanib bo‘lmadi' };
    }
  };
  const hook = await call('setWebhook', {
    url: `${origin}/telegram/webhook`, secret_token: await webhookSecret(env), allowed_updates: ['message'],
  });
  if (!hook.ok) return text(`XATO: Telegram: ${hook.description ?? 'xato'}. Tokenni tekshiring.`, 502);
  // Command list for every private chat. The default list and the private-chat list are both written, so no narrower
  // list can hide it. Any chat-only list left for an admin is cleared, so admins see exactly what everyone sees.
  const lists: { ok: boolean; description?: string }[] = [];
  for (const scope of [{ type: 'default' }, { type: 'all_private_chats' }]) {
    lists.push(await call('setMyCommands', { commands: commandList('en'), scope }));
    for (const lang of ['uz', 'ru'] as const) lists.push(await call('setMyCommands', { commands: commandList(lang), scope, language_code: lang }));
  }
  const admins = (env.ADMIN_TELEGRAM_IDS ?? '').split(',').map((v) => Number(v.trim())).filter((n) => Number.isSafeInteger(n) && n > 0);
  for (const chat_id of admins) {
    for (const language_code of [undefined, 'uz', 'ru'] as const) {
      lists.push(await call('deleteMyCommands', { scope: { type: 'chat', chat_id }, ...(language_code ? { language_code } : {}) }));
    }
  }
  // The menu button opens the command list for everyone. The Mini App opens from /start and the game button.
  const menu = await call('setChatMenuButton', { menu_button: { type: 'commands' } });
  for (const chat_id of admins) lists.push(await call('setChatMenuButton', { chat_id, menu_button: { type: 'commands' } }));
  return text(`OK: Baza tayyor\nOK: Bot ulandi\n${lists.every((c) => c.ok) ? 'OK:' : 'DIQQAT:'} Buyruqlar hammaga\n${menu.ok ? 'OK:' : 'DIQQAT:'} Menyu tugmasi\n\nEndi botga /start yozing.`);
}
