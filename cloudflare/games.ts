import { syncCoins } from './coins.ts';

// [bir ochkoga tanga, sekundiga eng ko'p ochko]
const GAMES: Record<string, [number, number]> = { dragon: [200, 1], hunter: [50, 6], maze: [1000, 0.34], race: [250, 2], arena: [200, 2], tower: [250, 2] };
const RUNS = 3, MAX = 5000; // har o'yinga kuniga 3 ta mukofotli raund

/** score yo'q = raund boshlandi; score bor = tugadi. Mukofotni server hisoblaydi. */
export async function playGame(db: any, userId: number, body: any) {
  const g = String(body?.game);
  if (!Object.hasOwn(GAMES, g) || !(await syncCoins(db, userId, { taps: 0 }))) return null;
  const row = await db.prepare('SELECT data, ver FROM coin_wallets WHERE user_id = ?1').bind(userId).first();
  const w = JSON.parse(row.data), now = Date.now(), day = new Date(now).toISOString().slice(0, 10);
  if (w.gday !== day) { w.gday = day; w.gruns = {}; }
  let reward = 0;
  if (body.score === undefined) w.grun = { g, at: now };
  else {
    if (w.grun?.g !== g) {
      // The same round again (the first answer was lost): repeat its result and pay nothing new.
      const last = w.gres;
      return last && last.g === g && now - last.at < 120_000 ? { reward: last.reward, left: last.left } : null;
    }
    const [coin, rate] = GAMES[g];
    const score = Math.max(0, Math.min(Math.floor(Number(body.score)) || 0, Math.floor((now - w.grun.at) / 1000 * rate)));
    if ((w.gruns[g] || 0) < RUNS) reward = Math.min(MAX, score * coin);
    if (reward) { w.gruns[g] = (w.gruns[g] || 0) + 1; w.coins += reward; w.total += reward; }
    w.gres = { g, reward, left: RUNS - (w.gruns[g] || 0), at: now };
    delete w.grun;
  }
  const saved = await db.prepare('UPDATE coin_wallets SET data = ?1, total = ?2, ver = ver + 1 WHERE user_id = ?3 AND ver = ?4')
    .bind(JSON.stringify(w), Math.floor(w.total), userId, row.ver).run();
  return saved.meta.changes ? { reward, left: RUNS - (w.gruns[g] || 0) } : null;
}
