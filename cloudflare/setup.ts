// Qo'lda bajariladigan qadamlarsiz sozlash: jadvallar va Telegram webhook.
import { SCHEMA } from './schema.ts';
import { commandList } from './bot.ts';

// Faqat natija eslab qolinadi: Workers'da bir so'rovning promise'ini boshqasi kuta olmaydi.
const ready = new WeakSet<object>();

/** Jadvallarni yo'q bo'lsa yaratadi (har bir baza uchun bir marta). */
export async function ensureSchema(db: D1Database): Promise<void> {
  if (ready.has(db)) return;
  await db.batch(SCHEMA.map((sql) => db.prepare(sql)));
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
export async function setup(origin: string, env: { DB: D1Database; TELEGRAM_BOT_TOKEN?: string; TELEGRAM_WEBHOOK_SECRET?: string; MINI_APP_URL?: string }) {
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
  // Command menu in the chat: English by default, Uzbek and Russian by Telegram language.
  const commands = [await call('setMyCommands', { commands: commandList('en') })];
  for (const lang of ['uz', 'ru'] as const) commands.push(await call('setMyCommands', { commands: commandList(lang), language_code: lang }));
  const menu = await call('setChatMenuButton', { menu_button: { type: 'web_app', text: 'Golden Egg', web_app: { url: origin } } });
  return text(`OK: Baza tayyor\nOK: Bot ulandi\n${commands.every((c) => c.ok) ? 'OK:' : 'DIQQAT:'} Buyruqlar\n${menu.ok ? 'OK:' : 'DIQQAT:'} Menyu tugmasi\n\nEndi botga /start yozing.`);
}
