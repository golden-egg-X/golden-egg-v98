// Server ham, ilova ham shu bitta formuladan foydalanadi.
export type GameId = 'dragon' | 'hunter' | 'piano' | 'ninja'
/** Yaxshi o'yinchining sekundiga ochkosi: 4 o'yin shu orqali tenglashtiriladi. */
export const PAR: Record<GameId, number> = { dragon: .55, hunter: 3.5, piano: 2.8, ninja: 1.2 }

/** Mahorat bilan yaxshi o'ynalgan 1 sekund = 4 ♤, yo'ldan yig'ilgani yana 4 ♤ gacha. */
export function runReward(id: GameId, sec: number, score: number, bonus: number) {
  if (!(score > 0)) return 0
  const s = Math.max(0, Math.min(sec, 600)), skill = Math.min(1, score / Math.max(1, s * PAR[id]))
  return Math.round(20 + s * 4 * skill + Math.max(0, Math.min(Math.floor(bonus) || 0, s * 4)))
}

export const MAX_LEVEL = 100
/** Darajadan keyingisiga kerak o'yin ♤ (L → L+1): 2-daraja 10 000, 3-daraja 25 000, 100-daraja 29 998 000. */
export const levelNeed = (level: number) => { const n = level + 1; return 3_000 * n * n - 2_000 }
/** Jami o'yin ♤ bo'yicha daraja (kuniga cheklovsiz). */
export function rawLevel(total = 0) {
  let level = 1, rest = Math.max(0, total)
  while (level < MAX_LEVEL && rest >= levelNeed(level)) { rest -= levelNeed(level); level++ }
  return level
}
/** Ko'rsatiladigan daraja `level` uchun progress. rest `need` dan oshmaydi. */
export function progressOf(total = 0, level = 1) {
  let rest = Math.max(0, total)
  for (let k = 1; k < level; k++) rest -= levelNeed(k)
  if (level >= MAX_LEVEL) return { level, rest: 0, need: 0, part: 1 }
  const need = levelNeed(level)
  rest = Math.max(0, Math.min(rest, need))
  return { level, rest, need, part: rest / need }
}
/** Kuniga bittadan ko'p daraja yo'q. Server ham, ilova ham shu funksiyadan foydalanadi. */
export function raiseLevel(glvl: number, glvlDay: string | undefined, total: number, day: string) {
  const raw = rawLevel(total)
  if (glvl >= MAX_LEVEL || raw <= glvl || glvlDay === day) return { glvl, glvlDay, up: false }
  return { glvl: glvl + 1, glvlDay: day, up: true }
}
