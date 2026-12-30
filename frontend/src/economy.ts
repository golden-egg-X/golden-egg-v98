// Coin rules shared by the Mini App and the Worker. The Worker is the source of truth.
export type Up = 'tap' | 'tank' | 'nest' | 'mine' | 'obsidian' | 'forge' | 'vault' | 'dragon'
export type Wallet = { coins: number; total: number; taps: number; energy: number; at: number; day: string; streak: number; days: number; fire?: number; fireDay?: string; fireUsed?: number; glvl?: number; glvlDay?: string; up: Record<Up, number> }
export const RANKS = [0, 250_000, 1_500_000, 7_500_000, 30_000_000, 150_000_000]
// Weekly clan chests: [coins the whole clan must earn, reward for each active member]
export const CLAN_CHESTS = [[2_000_000, 25_000], [10_000_000, 100_000], [50_000_000, 400_000]] as const
export const CLAN_MIN_OWN = 50_000
export const LEAGUES = [ // name, egg light, egg dark
  ['Bronza', '#FF4B5C', '#0E0609'], ['Kumush', '#C8DCFF', '#070910'], ['Oltin', '#FF4B5C', '#0E0609'],
  ['Platina', '#B9F5D9', '#070910'], ['Olmos', '#C8DCFF', '#070910'], ['Qora ajdar', '#FF4B5C', '#0E0609'],
] as const
const price = (base: number, grow: number) => (level: number) => Math.round(base * grow ** level)
export const COSTS: Record<Up, (level: number) => number> = { tap: price(200, 2.2), tank: price(250, 2), nest: price(500, 1.8), mine: price(3_000, 1.9), obsidian: price(20_000, 1.9), forge: price(90_000, 1.9), vault: price(500_000, 2), dragon: price(2_500_000, 2) }
export const CARDS = { nest: 720, mine: 600, obsidian: 2_500, forge: 9_000, vault: 40_000, dragon: 150_000 } // coins per hour per level
const OFFLINE_CAP = 3 * 3600 // seconds of passive income kept while away
export const rates = (w: Wallet) => ({ power: 1 + w.up.tap, max: 500 + 250 * w.up.tank, hour: Object.entries(CARDS).reduce((sum, [id, n]) => sum + n * (w.up[id as Up] ?? 0), 0) })
export const fresh = (now = Date.now()): Wallet => ({ coins: 0, total: 0, taps: 0, energy: 500, at: now, day: '', streak: 0, days: 0, up: { tap: 0, tank: 0, nest: 0, mine: 0, obsidian: 0, forge: 0, vault: 0, dragon: 0 } })
// Every 40th tap is a golden hit. Deterministic, so phone and server always agree.
export function tapOnce(w: Wallet) {
  const power = rates(w).power
  const burning = (w.fire || 0) > 0 // dark fire: x5 and no energy cost
  if (!burning && w.energy < power) return 0
  let gain = (++w.taps % 40 === 0 ? power * 10 : power) * (burning ? 5 : 1)
  if (w.taps % CHEST === 0) gain += power * 100
  if (burning) w.fire!--; else w.energy -= power
  w.coins += gain; w.total += gain
  return gain
}
export function settle(w: Wallet, now = Date.now()) {
  const sec = Math.max(0, (now - w.at) / 1000), r = rates(w)
  const earned = r.hour * Math.min(sec, OFFLINE_CAP) / 3600
  w.coins += earned; w.total += earned
  w.energy = Math.min(r.max, w.energy + sec * 3)
  w.at = now
}
export function buy(w: Wallet, id: Up) {
  settle(w)
  const level = w.up[id] ?? 0, cost = COSTS[id](level)
  if (w.coins < cost) return
  w.coins -= cost; w.total = Math.max(0, w.total - cost); w.up[id] = level + 1
}
export const CHEST = 500, FIRES = 3
export function lightFire(w: Wallet, day: string) {
  if (w.fireDay !== day) { w.fireDay = day; w.fireUsed = 0 }
  if ((w.fire || 0) > 0 || (w.fireUsed || 0) >= FIRES) return
  w.fireUsed = (w.fireUsed || 0) + 1; w.fire = 100
}
export function claimDaily(w: Wallet, day: string) {
  if (w.day === day) return
  const yesterday = new Date(Date.parse(day) - 86_400_000).toISOString().slice(0, 10)
  w.streak = w.day === yesterday ? w.streak + 1 : 1
  w.day = day
  w.days = (w.days || 0) + 1
  const reward = 500 * Math.min(w.streak, 7)
  w.coins += reward; w.total += reward
}
export const COUNTRIES = 'AD AE AF AG AI AL AM AO AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GT GU GW GY HK HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW'.split(' ')
export const COUNTRY_WAIT = 7 * 86_400_000 // how often a player may change country
// Egg evolution path by total coins: names are [uz, ru, en].
export const EVOLUTIONS = [
  { need: 0, color: '#8d8a99', name: ['Urug‘ tuxum', 'Яйцо-зародыш', 'Seed egg'] },
  { need: 10_000, color: '#FF4B5C', name: ['Yoriq tuxum', 'Треснувшее яйцо', 'Cracked egg'] },
  { need: 100_000, color: '#FF4B5C', name: ['Olov yadrosi', 'Огненное ядро', 'Fire core'] },
  { need: 1_000_000, color: '#3DDC97', name: ['Kristall tuxum', 'Кристальное яйцо', 'Crystal egg'] },
  { need: 10_000_000, color: '#6EA0FF', name: ['Tumanlik tuxumi', 'Яйцо туманности', 'Nebula egg'] },
  { need: 100_000_000, color: '#FF4B5C', name: ['Galaktika ajdari', 'Галактический дракон', 'Galaxy dragon'] },
]
export const stageOf = (total: number) => EVOLUTIONS.filter(e => total >= e.need).length - 1

// Do'stlar mukofoti: faol do'st = 1000 tap va 2 kun o'yin.
// Har bir do'st uchun stavka taklif qilingan faol do'stlar soniga bog'liq. Daraja oshsa, oldingi do'stlar ham yangi stavka bo'yicha to'lanadi.
export const CHAIN = { active: 1000, days: 2 }
export const FRIEND_TIERS: readonly [number, number][] = [[50, 15_000], [100, 20_000], [200, 25_000]]
export const friendRate = (n: number) => FRIEND_TIERS.find(([max]) => n <= max)?.[1] ?? 30_000
