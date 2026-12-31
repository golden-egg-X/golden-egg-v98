import { syncCoins } from './coins.ts';
import { runReward, raiseLevel, type GameId } from '../frontend/src/reward.ts';

// Sekundiga eng ko'p ishonarli ochko (firibgarlik chegarasi).
const GAMES: Record<string, number> = { dragon: 1, hunter: 6, piano: 10, ninja: 5 };
const RUNS = 5; // har o'yin kuniga 5 marta

/** score yo'q = raund boshlandi; score bor = tugadi; card = story rasmi. ♤ ni server hisoblaydi. */
export async function playGame(db: any, userId: number, body: any) {
  if (typeof body?.card === 'string') return saveCard(db, userId, body.card);
  const g = String(body?.game);
  if (!Object.hasOwn(GAMES, g) || !(await syncCoins(db, userId, { taps: 0 }))) return null;
  const row = await db.prepare('SELECT data, ver FROM coin_wallets WHERE user_id = ?1').bind(userId).first();
  const w = JSON.parse(row.data), now = Date.now(), day = new Date(now).toISOString().slice(0, 10);
  if (w.gday !== day) { w.gday = day; w.gruns = {}; }
  let levelUp = false;
  const result = async (reward: number) => {
    const total = w.spade || 0;
    const above = await db.prepare('SELECT COUNT(*) AS n FROM (SELECT p.user_id FROM game_points p JOIN users u ON u.telegram_id = p.user_id WHERE u.hidden = 0 GROUP BY p.user_id HAVING SUM(p.points) > ?1)').bind(total).first();
    return { reward, left: Math.max(0, RUNS - (w.gruns[g] || 0)), total, rank: above.n + 1, balance: Math.floor(w.coins), earned: Math.floor(w.total), level: w.glvl ?? 1, up: levelUp };
  };
  let reward = 0;
  if (body.score === undefined) {
    if ((w.gruns[g] || 0) >= RUNS) return { locked: true, left: 0 };
    w.gruns[g] = (w.gruns[g] || 0) + 1; w.grun = { g, at: now };
  } else {
    if (w.grun?.g !== g) {
      const last = w.gres;
      return last && last.g === g && now - last.at < 120_000 ? result(last.reward) : null;
    }
    const rate = GAMES[g], sec = (now - w.grun.at) / 1000;
    const score = Math.max(0, Math.min(Math.floor(Number(body.score)) || 0, Math.floor(sec * rate)));
    reward = runReward(g as GameId, sec, score, Number(body.bonus));
    w.spade = (w.spade || 0) + reward; w.coins += reward; w.gres = { g, reward, at: now };
    delete w.grun;
  }
  const lvl = raiseLevel(w.glvl ?? 1, w.glvlDay, w.spade || 0, day);
  w.glvl = lvl.glvl; w.glvlDay = lvl.glvlDay; levelUp = lvl.up;
  const saved = await db.prepare('UPDATE coin_wallets SET data = ?1, total = ?4, ver = ver + 1 WHERE user_id = ?2 AND ver = ?3')
    .bind(JSON.stringify(w), userId, row.ver, Math.floor(w.total)).run();
  if (!saved.meta.changes) return null;
  if (reward) await db.prepare('INSERT INTO game_points (user_id, day, points) VALUES (?1, ?2, ?3) ON CONFLICT (user_id, day) DO UPDATE SET points = points + excluded.points').bind(userId, day, reward).run();
  return result(reward);
}

async function saveCard(db: any, userId: number, b64: string) {
  if (b64.length > 600_000 || !b64.startsWith('/9j/')) return null; // faqat kichik JPEG
  const img = Uint8Array.from(atob(b64), c => c.charCodeAt(0)), token = crypto.randomUUID();
  await db.prepare('INSERT INTO story_cards (user_id, token, img) VALUES (?1, ?2, ?3) ON CONFLICT (user_id) DO UPDATE SET token = excluded.token, img = excluded.img').bind(userId, token, img).run();
  return { path: `/api/story/${token}.jpg` };
}
