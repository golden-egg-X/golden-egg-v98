// Matnlar o‘zbekcha manba satri bo‘yicha tarjima qilinadi. Tarjima topilmasa o‘zbekchasi chiqadi.
export const LANGS = [
  ['en', 'English'], ['ru', 'Русский'], ['uz', 'O‘zbekcha'], ['es', 'Español'], ['fa', 'فارسی'],
  ['ar', 'العربية'], ['id', 'Bahasa Indonesia'], ['pt', 'Português'], ['tr', 'Türkçe'], ['vi', 'Tiếng Việt'],
] as const
export type Lang = typeof LANGS[number][0]

// Only the chosen language is downloaded. Uzbek is the source text, so it needs no file.
const FILES: Record<Exclude<Lang, 'uz'>, () => Promise<{ default: Record<string, string> }>> = {
  en: () => import('./lang/en'), ru: () => import('./lang/ru'), es: () => import('./lang/es'),
  fa: () => import('./lang/fa'), ar: () => import('./lang/ar'), id: () => import('./lang/id'),
  pt: () => import('./lang/pt'), tr: () => import('./lang/tr'), vi: () => import('./lang/vi'),
}
const TABLES = new Map<Lang, Map<string, string>>()
export async function loadLang(lang: Lang) {
  if (lang === 'uz' || TABLES.has(lang)) return
  TABLES.set(lang, new Map(Object.entries((await FILES[lang]()).default)))
}

const KEY = 'golden-egg-lang'
const isLang = (v: unknown): v is Lang => LANGS.some(([id]) => id === v)

/** Saved choice, then the Telegram language, then the browser language. */
function detect(): Lang {
  try { const saved = localStorage.getItem(KEY); if (isLang(saved)) return saved } catch { /* storage blocked */ }
  const telegram = (window.Telegram?.WebApp as { initDataUnsafe?: { user?: { language_code?: string } } } | undefined)?.initDataUnsafe?.user?.language_code
  const code = (telegram ?? navigator.language ?? '').slice(0, 2).toLowerCase()
  return isLang(code) ? code : 'en'
}

let current: Lang = detect()
export const getLang = () => current

export function applyLang(lang: Lang) {
  current = lang
  document.documentElement.lang = lang
  document.documentElement.dir = lang === 'fa' || lang === 'ar' ? 'rtl' : 'ltr'
}
export function saveLang(lang: Lang) {
  applyLang(lang)
  try { localStorage.setItem(KEY, lang) } catch { /* memory only */ }
}

const fill = (text: string, args: (string | number)[]) => text.replace(/\{(\d)\}/g, (_, i) => String(args[Number(i)] ?? ''))

export function t(key: string, ...args: (string | number)[]): string {
  const value = TABLES.get(current)?.get(key)
  return fill(value ?? key, args)
}

// Messages that were already filled in before rendering (state, server text).
const PATTERNS = [
  'RHYTHM BONUS · {0} TAP',
  'Tuxum ochildi: +{0} GOLD va +{1} XP. 10 daqiqalik TAP rejimi boshlandi!',
  '{0} ta yangi tekshiruv belgisi qo‘shildi.',
  'Nusxalab bo‘lmadi. Havolani qo‘lda belgilang: {0}',
  '{0} yengildi!',
  '{0} tuxum sizniki!',
  '{0} ta o‘z joyida · {1} ta boshqa joyda',
].map(key => ({ key, re: new RegExp(`^${key.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{\d\}/g, '(.+?)')}$`) }))

export function tx(text: string): string {
  if (TABLES.get(current)?.has(text)) return t(text)
  for (const { key, re } of PATTERNS) {
    const found = re.exec(text)
    if (found) return t(key, ...found.slice(1).map(tx))
  }
  return text
}
