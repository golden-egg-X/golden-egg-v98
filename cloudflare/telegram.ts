// Telegram Mini App initData verification (HMAC-SHA256).
// https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app

export type TelegramUser = { id: number; first_name: string; username?: string };
export type Verified = { user: TelegramUser; startParam: string | null };

const encoder = new TextEncoder();
const MAX_AGE_SECONDS = 24 * 60 * 60;

async function hmac(key: BufferSource, message: string): Promise<ArrayBuffer> {
  const k = await crypto.subtle.importKey('raw', key, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return crypto.subtle.sign('HMAC', k, encoder.encode(message));
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function verifyInitData(initData: string, botToken: string, now = Date.now()): Promise<Verified | null> {
  const params = new URLSearchParams(initData);
  const hash = params.get('hash');
  if (!hash) return null;
  params.delete('hash');
  const checkString = [...params.entries()]
    .map(([k, v]) => `${k}=${v}`)
    .sort()
    .join('\n');
  const secret = await hmac(encoder.encode('WebAppData'), botToken);
  const expected = [...new Uint8Array(await hmac(secret, checkString))]
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  if (!safeEqual(expected, hash)) return null;

  const age = now / 1000 - Number(params.get('auth_date'));
  if (!Number.isFinite(age) || age > MAX_AGE_SECONDS || age < -60) return null;

  try {
    const user = JSON.parse(params.get('user') ?? '') as TelegramUser;
    if (!Number.isSafeInteger(user.id) || user.id <= 0 || typeof user.first_name !== 'string') return null;
    return { user, startParam: params.get('start_param') };
  } catch {
    return null;
  }
}
