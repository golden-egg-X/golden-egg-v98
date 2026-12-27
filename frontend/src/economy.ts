// Coin rules shared by the Mini App and the Worker. The Worker is the source of truth.
export type Up = 'tap' | 'tank' | 'nest' | 'mine' | 'obsidian' | 'forge' | 'vault' | 'dragon'
export type Wallet = { coins: number; total: number; taps: number; energy: number; at: number; day: string; streak: number; days: number; fire?: number; fireDay?: string; fireUsed?: number; up: Record<Up, number> }
export const RANKS = [0, 250_000, 1_500_000, 7_500_000, 30_000_000, 150_000_000]
// Weekly clan chests: [coins the whole clan must earn, reward for each active member]
export const CLAN_CHESTS = [[2_000_000, 25_000], [10_000_000, 100_000], [50_000_000, 400_000]] as const
export const CLAN_MIN_OWN = 50_000
export const LEAGUES = [ // name, egg light, egg dark
  ['Bronza', '#c9824a', '#2a1206'], ['Kumush', '#d7dde8', '#232935'], ['Oltin', '#ffd45c', '#3a2503'],
  ['Platina', '#8ff0e4', '#062b2b'], ['Olmos', '#8ab8ff', '#0a1650'], ['Qora ajdar', '#ff4d6d', '#170006'],
] as const
const price = (base: number, grow: number) => (level: number) => Math.round(base * grow ** level)
export const COSTS: Record<Up, (level: number) => number> = { tap: price(200, 2.2), tank: price(250, 2), nest: price(500, 1.8), mine: price(3_000, 1.9), obsidian: price(20_000, 1.9), forge: price(90_000, 1.9), vault: price(500_000, 2), dragon: price(2_500_000, 2) }
const CARDS = { nest: 120, mine: 600, obsidian: 2_500, forge: 9_000, vault: 40_000, dragon: 150_000 } // coins per hour per level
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
  w.coins -= cost; w.up[id] = level + 1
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
export const COUNTRIES = 'AE AF AM AR AT AU AZ BD BE BG BR BY CA CH CL CN CO CZ DE DK DZ EE EG ES ET FI FR GB GE GH GR HK HR HU ID IE IL IN IQ IR IT JO JP KE KG KH KR KW KZ LB LK LT LV MA MD MM MN MX MY NG NL NO NP NZ OM PE PH PK PL PS PT QA RO RS RU SA SE SG SI SK SY TH TJ TM TN TR TW TZ UA UG US UZ VE VN YE ZA'.split(' ')
export const COUNTRY_WAIT = 7 * 86_400_000 // how often a player may change country
// Egg evolution path by total coins: names are [uz, ru, en].
export const EVOLUTIONS = [
  { need: 0, color: '#8d8a99', name: ['Urug‘ tuxum', 'Яйцо-зародыш', 'Seed egg'] },
  { need: 10_000, color: '#c9824a', name: ['Yoriq tuxum', 'Треснувшее яйцо', 'Cracked egg'] },
  { need: 100_000, color: '#ff5a36', name: ['Olov yadrosi', 'Огненное ядро', 'Fire core'] },
  { need: 1_000_000, color: '#4fd8ff', name: ['Kristall tuxum', 'Кристальное яйцо', 'Crystal egg'] },
  { need: 10_000_000, color: '#a86bff', name: ['Tumanlik tuxumi', 'Яйцо туманности', 'Nebula egg'] },
  { need: 100_000_000, color: '#ffd45c', name: ['Galaktika ajdari', 'Галактический дракон', 'Galaxy dragon'] },
]
export const stageOf = (total: number) => EVOLUTIONS.filter(e => total >= e.need).length - 1
