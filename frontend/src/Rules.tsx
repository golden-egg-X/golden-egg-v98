// Plain-language rules: how each part works, where income comes from, the rankings and the airdrop plan.
// Every number here comes from economy.ts, coins.ts and the Worker. The token plan is a proposal, not a promise.
import { Coins, Egg, Flag, ListTodo, Swords, Trophy, Users, Gem, ArrowLeft } from 'lucide-react'
import { t } from './i18n'

type Item = [string, string]
type Section = { icon: typeof Egg; title: string; items: Item[] }

const SECTIONS: Section[] = [
  { icon: Coins, title: 'Pul turlari', items: [
    ['Tanga', 'Asosiy valyuta. Tap, passiv daromad va do‘stlar mukofoti shu bilan beriladi.'],
    ['GOLD', 'Vazifa va yutuq mukofotlari.'],
    ['XP', 'Darajangiz. Vazifalar va yutuqlar beradi.'],
    ['Muhim', 'Tanga, GOLD va XP virtual. Ularni pulga almashtirib bo‘lmaydi.'],
  ] },
  { icon: Egg, title: 'Asosiy o‘yin', items: [
    ['Tap', 'Har bir tap tanga beradi. Tap darajasi oshsa, har tap ko‘proq beradi.'],
    ['Energiya', 'Har tap energiya sarflaydi. Energiya soniyasiga 3 birlik tiklanadi. Maksimum energiya kuchaytirishga bog‘liq.'],
    ['Oltin zarba', 'Har 40-tapda tap kuchining 10 barobari.'],
    ['Sandiq', 'Har 500-tapda qo‘shimcha sandiq: tap kuchining 100 barobari.'],
    ['Qora olov', 'Kuniga 3 marta yoqiladi. 100 tap davomida 5 barobar, energiya sarflanmaydi.'],
    ['Kunlik bonus', '500 tangadan boshlanadi. Ketma-ket kunlar bilan oshadi, 7-kundan keyin eng ko‘pi 3 500 tanga. Bir kun o‘tkazib yuborilsa, qaytadan boshlanadi.'],
  ] },
  { icon: Gem, title: 'Passiv daromad', items: [
    ['Kartalar', 'Har bir karta soatiga tanga beradi. Daraja oshsa, daromad ham oshadi.'],
    ['Oflayn', 'Ilova yopiq bo‘lsa ham daromad yig‘iladi, lekin eng ko‘pi 3 soatlik.'],
  ] },
  { icon: Trophy, title: 'Liga va reyting', items: [
    ['Liga', 'Jami yig‘ilgan tangangiz bilan belgilanadi. Balans emas, jami daromad hisobga olinadi.'],
    ['Chegaralar', 'Bronza 0 · Kumush 250 000 · Oltin 1 500 000 · Platina 7 500 000 · Olmos 30 000 000 · Qora ajdar 150 000 000 tanga.'],
  ] },
  { icon: Flag, title: 'Davlatlar jangi', items: [
    ['Hafta', 'Har hafta davlatlar tanga yig‘ishda bellashadi. Hafta UTC bo‘yicha dushanbadan boshlanadi.'],
    ['G‘olib', 'G‘olib davlatda kamida 1 000 tanga yig‘gan har bir o‘yinchiga +50 000 tanga.'],
    ['Davlat', 'Davlatni 7 kunda bir marta almashtirish mumkin.'],
  ] },
  { icon: Swords, title: 'Klan jangi', items: [
    ['Klan reytingi', 'Klanlar haftalik XP bo‘yicha raqobatlashadi.'],
    ['Klan sandig‘i', 'Klan haftada 2 000 000 tanga yig‘sa, har bir faol a’zoga +25 000 tanga. 10 000 000 da +100 000, 50 000 000 da +400 000 tanga.'],
    ['Faol a’zo', 'O‘zi haftada kamida 50 000 tanga yig‘gan a’zo. Har bir sandiq haftada bir marta ochiladi.'],
  ] },
  { icon: Users, title: 'Referal (do‘stlar)', items: [
    ['Faol do‘st', 'Do‘st 1 000 tap qilib, 2 kun o‘ynasa faol hisoblanadi.'],
    ['Mukofot', 'Har bir faol do‘st uchun: 0–50 do‘st — 15 000 tanga; 51–100 — 20 000; 101–200 — 25 000; 200 dan ko‘p — 30 000 tanga.'],
    ['Daraja', 'Daraja oshsa, barcha do‘stlaringiz yangi stavka bo‘yicha to‘lanadi.'],
    ['5%', 'Do‘stingiz topgan tanganing 5% i sizga qo‘shiladi. Do‘stingizdan hech narsa ayirilmaydi.'],
  ] },
  { icon: ListTodo, title: 'Vazifalar', items: [
    ['Kanal va guruh', 'Kanalga, keyin guruhga obuna. Har biri uchun bir marta 5 000 tanga va 10 XP.'],
    ['Tuxum', 'Birinchi tuxumni ochish: 25 GOLD, 5 XP.'],
    ['Do‘stlar', '5 ta do‘st: 100 GOLD, 20 XP. 10 ta do‘st: 250 GOLD, 50 XP.'],
    ['Davlat va klan', 'Davlatga qo‘shilish va klanga qo‘shilish: har biri 50 GOLD, 10 XP.'],
  ] },
  { icon: Gem, title: 'Airdrop va token', items: [
    ['Tayyorlik', 'Airdrop tayyorligi faqat ko‘rsatkich: tanga, faol kunlar va do‘stlar bo‘yicha foiz. Mukofot va’da qilinmaydi.'],
    ['Taklif (tasdiqlanmagan)', 'Jami 500 000 000 token: 60% airdrop va o‘yinchilar (300 000 000), 15% loyiha rivoji (75 000 000), 10% likvidlik (50 000 000), 10% jamoa (50 000 000), 5% marketing (25 000 000).'],
    ['Listing', 'Birjaga chiqish hali belgilanmagan. Narx va miqdor kafolatlanmaydi.'],
    ['O‘zgarish', 'Yakuniy taqsimot egalar, huquqiy ekspertiza va audit tasdig‘idan keyin o‘zgarishi mumkin.'],
  ] },
]

export function Rules({ onBack }: { onBack: () => void }) {
  return <div className="rules">
    <button type="button" className="chip rules-back" onClick={onBack}><ArrowLeft size={16} aria-hidden="true"/> {t('Orqaga')}</button>
    <header className="rules-hero">
      <h1>{t('Qoidalar')}</h1>
      <p>{t('Har bir bo‘lim qanday ishlashi, daromad qayerdan kelishi va airdrop sxemasi.')}</p>
    </header>
    {SECTIONS.map(s => { const Icon = s.icon; return <section className="rules-card" key={s.title}>
      <h2><Icon size={18} aria-hidden="true"/> {t(s.title)}</h2>
      <ul>{s.items.map(([k, v]) => <li key={k}><b>{t(k)}</b><span>{t(v)}</span></li>)}</ul>
    </section> })}
    <p className="rules-note">{t('Bu o‘yin. Tanga, GOLD va XP virtual. Bu moliyaviy maslahat emas.')}</p>
  </div>
}
