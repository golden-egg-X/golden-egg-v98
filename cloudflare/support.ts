// Maslahat va yordam: o'yinchi xabari bot orqali yordam hisobiga boradi, "Reply" javobi qaytadi.
export const SUPPORT_ID = 8848186614;

const send = async (token: string, chat_id: number, text: string) => {
  try {
    const res = await fetch(`https://api.telegram.org/bot${token.trim()}/sendMessage`, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ chat_id, text }),
    });
    return res.ok;
  } catch { return false; }
};

type User = { id: number; first_name: string; username?: string };

export async function sendSupport(db: D1Database, token: string | undefined, user: User, body: unknown): Promise<{ status: number; detail?: string }> {
  const raw = (body as { text?: unknown } | null)?.text;
  const text = typeof raw === 'string' ? raw.trim() : '';
  if (!text || text.length > 1000) return { status: 400, detail: 'bad_text' };
  if (!token) return { status: 503, detail: 'failed' };
  const now = Math.floor(Date.now() / 1000), key = `support:${user.id}`;
  // Bir o'yinchi daqiqada bitta xabar.
  const slot = await db.prepare('INSERT INTO app_config (key, value) VALUES (?1, ?2) ON CONFLICT(key) DO UPDATE SET value = ?2 WHERE CAST(value AS INTEGER) <= ?3')
    .bind(key, String(now), now - 60).run();
  if (!slot.meta.changes) return { status: 429, detail: 'wait' };
  const who = `${user.first_name}${user.username ? ` @${user.username}` : ''}`;
  if (await send(token, SUPPORT_ID, `#u${user.id} ${who}\n\n${text}`)) return { status: 200 };
  await db.prepare('DELETE FROM app_config WHERE key = ?1').bind(key).run();
  return { status: 502, detail: 'failed' };
}

type Message = { chat?: { id?: unknown }; text?: unknown; reply_to_message?: { text?: unknown; from?: { is_bot?: unknown } } };

/** Yordam hisobi bot yuborgan xabarga "Reply" qilsa, javob o'yinchiga boradi. */
export async function relayReply(token: string | undefined, message: Message): Promise<string | null> {
  const quoted = message.reply_to_message;
  if (message.chat?.id !== SUPPORT_ID || !quoted?.from?.is_bot || typeof quoted.text !== 'string' || typeof message.text !== 'string') return null;
  const id = /^#u(\d{1,15}) /.exec(quoted.text)?.[1];
  if (!id || !token) return null;
  return await send(token, Number(id), `💬 Yordam xizmati:\n\n${message.text}`) ? '✅ Yuborildi' : '❌ Yuborilmadi';
}
