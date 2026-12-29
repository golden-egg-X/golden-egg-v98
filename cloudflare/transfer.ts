import { syncCoins } from './coins.ts';

const MIN = 1;
const WAR_SHARE = 0.5; // janglar va klan sandig'ida o'tkazmaning hisobga olinadigan ulushi

/** Tanga o'tkazish (limitsiz). Balans ham, `total` (reyting, liga, janglar) ham ko'chadi. */
export async function sendCoins(db: any, userId: number, body: any) {
  if (!(await syncCoins(db, userId, { taps: 0 }))) return { error: 'busy' };
  const read = (id: number) => db.prepare('SELECT u.first_name AS name, c.data, c.ver FROM coin_wallets c JOIN users u ON u.telegram_id = c.user_id WHERE c.user_id = ?1').bind(id).first();
  const mine = await read(userId);
  if (!mine) return { error: 'busy' };
  let w = JSON.parse(mine.data);
  const state = () => ({ me: userId, coins: Math.floor(w.coins), days: w.tapDays || 0, log: w.tlog ?? [] });
  if (body?.to === undefined) return state();
  const to = Number(body.to);
  if (!Number.isSafeInteger(to) || to <= 0 || to === userId) return { error: 'id' };
  let other = await read(to);
  if (!other) return { error: 'id' };
  if (body.amount === undefined) return { name: other.name };
  // Qabul qiluvchining haftalik hisobi o'tkazmadan oldin yangilanadi, aks holda janglarda ko'rinmaydi.
  if (!(await syncCoins(db, to, { taps: 0 }))) return { error: 'busy' };
  other = await read(to);
  const n = Number(body.amount), key = String(body.key ?? '');
  if (!key || w.tkey === key) return { error: 'repeat' };
  if ((w.tapDays || 0) < 2) return { error: 'new' };
  if (!Number.isInteger(n) || n < MIN) return { error: 'min' };
  if (n > w.coins) return { error: 'funds' };
  const o = JSON.parse(other.data), at = Date.now();
  Object.assign(w, { coins: w.coins - n, total: Math.max(0, w.total - n), tkey: key });
  o.coins += n;
  o.total += n;
  // Hisob = total - base: base'ni 50% ga surish janglarga faqat 50% ta'sir qoldiradi.
  const cut = Math.round(n * (1 - WAR_SHARE));
  for (const k of ['base', 'cbase']) {
    if (typeof w[k] === 'number') w[k] -= cut;
    if (typeof o[k] === 'number') o[k] += cut;
  }
  w.tlog = [{ n: -n, id: to, name: other.name, at }, ...(w.tlog ?? [])].slice(0, 10);
  o.tlog = [{ n, id: userId, name: mine.name, at }, ...(o.tlog ?? [])].slice(0, 10);
  // Bitta so'rov: ikkala hamyon birga o'zgaradi yoki hech biri o'zgarmaydi.
  const done = await db.prepare(`UPDATE coin_wallets SET data = CASE user_id WHEN ?1 THEN ?2 ELSE ?4 END, total = CASE user_id WHEN ?1 THEN ?7 ELSE ?8 END, ver = ver + 1
    WHERE user_id IN (?1, ?3) AND (SELECT COUNT(*) FROM coin_wallets WHERE (user_id = ?1 AND ver = ?5) OR (user_id = ?3 AND ver = ?6)) = 2`)
    .bind(userId, JSON.stringify(w), to, JSON.stringify(o), mine.ver, other.ver, Math.floor(w.total), Math.floor(o.total)).run();
  return done.meta.changes === 2 ? state() : { error: 'busy' };
}
