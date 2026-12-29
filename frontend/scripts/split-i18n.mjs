// s1–s4.ts asosiy manba. Bu skript har til uchun alohida fayl yasaydi (build paytida avtomatik ishlaydi).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
const dir = new URL('../src/i18n/', import.meta.url)
const langs = ['en', 'ru', 'es', 'fa', 'ar', 'id', 'pt', 'tr', 'vi']
const text = ['s1', 's2', 's3', 's4'].map(n => {
  const s = readFileSync(new URL(`${n}.ts`, dir), 'utf8')
  return s.slice(s.indexOf('`') + 1, s.lastIndexOf('`'))
}).join('\n')
const rows = text.split(/\r?\n/).filter(Boolean).map(line => line.split('|'))
mkdirSync(new URL('lang/', dir), { recursive: true })
langs.forEach((lang, i) => {
  const table = Object.fromEntries(rows.filter(r => r[i + 1] !== undefined).map(r => [r[0], r[i + 1]]))
  writeFileSync(new URL(`lang/${lang}.ts`, dir), `// Avtomatik yaratilgan, qo‘lda o‘zgartirmang.\nexport default ${JSON.stringify(table, null, 0)} as Record<string, string>\n`)
})
