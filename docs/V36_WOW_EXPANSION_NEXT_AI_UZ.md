# GOLDEN EGG V36 — WOW EXPANSION PACK (NEXT AI MUST READ)

> Maqsad: V35 loyihasini keyinchalik to‘liq yakunlaydigan AI uchun yangi, original, yuqori sifatli o‘yin tajribasi g‘oyalari va vizual effektlar spetsifikatsiyasi. Bu bosqich ataylab backend, DB, balans, token, referral yoki mukofot hisoblash qoidalarini o‘zgartirmaydi.

## 1. Hozirgi bosqichning aniq chegarasi

- Mavjud V35 funksiyalarini buzma va o‘chirib tashlama.
- Bu paket — yangi UX g‘oyalari, animatsiya dizayn tizimi, missiya konseptlari va keyingi AI uchun aniq bajarish rejasi.
- `style.css` ga qo‘shilgan V36 sinflari reusable visual toolkit. Ularning hammasi hozir UIga ulangan deb hisoblanmasin.
- Hali server API/DB talab qiladigan g‘oyalarni UI ichida soxta ishlaydigan qilib ko‘rsatma. `CONCEPT`, `PREVIEW` yoki `LOCKED` holatini aniq yoz.
- GOLD, XP, inventory, streak, leaderboard va har qanday mukofot faqat serverdan tasdiqlansin. Animatsiya hech qachon mukofot beruvchi mexanizm emas.

## 2. Yangi WOW tajribalari

### A. EGG REBIRTH — tuxumning qayta tug‘ilishi
Tuxum markazda turadi. Bosilganda:
1. fon yorug‘ligi 0.2 soniyada pasayadi;
2. tuxum atrofida 2 ta oltin orbit paydo bo‘ladi;
3. yoriqlar yorqin chiziq bo‘lib tarqaladi;
4. qisqa oq flash va zarrachalar;
5. tuxum ochilishidan keyin natija kartasi yumshoq scale + blur bilan chiqadi.
**Muhim:** natija faqat server claim/open muvaffaqiyatli javob bergach ko‘rsatiladi. Oldindan natijani ko‘rsatish yoki soxta rarity animatsiyasi yo‘q. Skip tugmasi bo‘lsin.

### B. GOLDEN PULSE — jonli energiya halqasi
Asosiy tap tugmasi bosilganda uning atrofida ikki halqa navbat bilan kengayib yo‘qoladi. Har 10/25/50 kabi UI milestone’da halqa biroz yorqinroq bo‘ladi. Bu faqat vizual; server mukofoti yoki bonus degani emas.

### C. STARFALL MOMENT — osmondan yulduz yog‘ilishi
Kunlik missiya bajarilganda yuqoridan 6–10 ta yulduz tushadi, markaziy medal bir marta aylanadi. Particle soni qurilma kuchiga qarab cheklansin. Reduced-motion holatida faqat medal rang almashsin.

### D. RARITY REVEAL — kolleksiya topilmasini ochish
Common, Rare, Epic, Legendary, Mythic uchun alohida rang palitrasi va ramka. Reveal davomiyligi 1.5–2.5 soniya, Skip mavjud. Rarity server javobidan olinadi; client tasodifiy tanlamaydi. Mythic effekt doimiy miltillamasin.

### E. GALAXY MAP — yulduzlar xaritasi
Kichik interaktiv galaktika: tugunlar — missiya, realm yoki lore bo‘limlari. Qulf belgisi va progress matni bo‘lsin. Tugun bosilganda qisqa info panel ochilsin. Ochilgan tugunlar serverdan olinadi; hozircha demo bo‘lsa preview deb yozilsin.

### F. STREAK CONSTELLATION — davomiylik turkumi
Kunlik kirish zanjiri oddiy raqam emas, yulduz turkumi ko‘rinishida ko‘rsatiladi. Har kun yangi yulduz ulanadi. Streak yo‘qolsa ayblovchi yoki uyaltiruvchi matn bo‘lmasin; qaytish uchun yumshoq “Yangi sayohatni boshlash” CTA ko‘rsatilsin. Streak server vaqtiga tayanadi.

### G. PORTAL TRANSITION — sahifalar orasida portal
Home → Tasks → Clan o‘tishida 150–220ms davom etadigan yumshoq yorug‘lik sweep va kontent fade. Har tabda to‘liq ekran animatsiya ishlatma; navigatsiya tez va darhol javob berishi shart.

### H. CLAN METEOR — jamoaviy maqsad
Klan maqsadi progressi to‘lganda meteor umumiy osmon bo‘ylab uchib o‘tadi, so‘ng jamoaviy emblem yonadi. Barcha hissa va natijalar serverda atomar hisoblanadi. Bir foydalanuvchi bir necha marta soxta hissa qo‘sha olmasin.

### I. ECHO LORE — olam hikoyalari
Har bir realm uchun 5–7 jumladan iborat qisqa hikoya, ovozsiz cinematic panel va “Keyingi sahifa” tugmasi. Lore o‘qish progressi kosmetik kolleksiya bilan bog‘lanishi mumkin, ammo mukofot shartlari server tomonidan belgilanmaguncha faqat ko‘rish tajribasi.

### J. DAILY BOSS: THE VOID EATER — kunlik hamjamiyat raqibi
Butun hamjamiyat birgalikda “Void Eater” energiya qalqonini kamaytiradi. Shaxsiy hissa, umumiy progress, reset va mukofot shartlari serverda yuritiladi. UIda real-time bo‘lmasa, “yangilangan vaqt” ko‘rsatilsin; soxta online son yoki jonli hisoblagich yasama.

### K. TREASURE TRAIL — uchta tanlovli sarguzasht
Kunlik mini-hikoya: uchta yo‘l/eshikdan birini tanlash, har biri boshqa lore yoki kosmetik yo‘lga olib boradi. Pullik tasodifiy mukofot, qimor mexanikasi yoki real pul va’dasi bo‘lmasin. Tanlov natijasi serverdan qaytsin; clientda oldindan ochib ko‘rsatma.

### L. PERSONAL HANGAR — shaxsiy kosmik xona
Foydalanuvchi ochgan tuxumlar, badge, realm va yulduz xaritalarini joylashtiradigan shaxsiy xona. Kosmetik itemlar faqat server inventorysida mavjud bo‘lsa “Owned” deb ko‘rsatiladi. Demo itemlar “Preview” bo‘lib qoladi.

## 3. Qo‘shimcha qulayliklar (UX)

- **Quick Mission button:** Home sahifada keyingi eng muhim missiyaga bitta bosishda o‘tish.
- **Mission time estimate:** “Taxminan 2 daqiqa” kabi faqat asosli taxmin; countdown bosimidan qochish.
- **Claim confirmation:** mukofot olishdan oldin item nomi va server tasdiqlash holatini aniq ko‘rsatish.
- **Offline/retry state:** internet uzilsa animatsiya bilan chalg‘itmasdan “Ulanish uzildi — qayta urinish” holati.
- **Haptic & sound:** default OFF; foydalanuvchi sozlamadan alohida yoqadi. Browser/Telegram qo‘llamasa jim ishlashda davom etadi.
- **Reduced motion:** `prefers-reduced-motion` va ilova ichidagi Motion: Low sozlamasi.
- **Accessibility:** tugmalar kamida 44px, matn kontrasti, rangdan tashqari ikonka/matn statusi, klaviatura fokuslari.
- **No fake urgency:** yolg‘on countdown, soxta online, “oxirgi imkoniyat” bosimi yo‘q.

## 4. Animatsiya standartlari

| Tur | Tavsiya |
|---|---:|
| Tap feedback | 80–140 ms |
| Tugma/card transition | 150–220 ms |
| Tab transition | 150–220 ms |
| Toast | 180–260 ms |
| Reward reveal | 1.5–2.5 s, Skip bilan |
| Cinematic | 2–4 s, Skip bilan |

- Transform/opacity afzal; layout-triggering animatsiyalardan qoch.
- Har ekranda ko‘pi bilan 10–14 yengil particle.
- `pointer-events:none` dekorativ qatlamlarda.
- Timer, observer va event listener cleanup qilinsin.
- Tab background bo‘lganda animatsiya pauza qilinsin.
- 320px, 360px, 390px Android Telegram WebViewda tekshir.
- Low-end Androidda blur va particle kamaytirilsin.

## 5. Keyingi AI uchun majburiy bajarish tartibi

1. `docs/V35_READ_FIRST_UZ.md`, `docs/V34_VISUAL_WOW_HANDOFF_UZ.md`, `docs/WOW_EXPERIENCE_BLUEPRINT_V32.md`, `docs/FEATURE_STATUS.md` va `NEXT_AI_HANDOFF.md` ni o‘qi.
2. V36 hujjatini to‘liq o‘qi; undagi g‘oyalarni mavjud V35 funksiyalar bilan solishtir, dublikat yaratma.
3. `frontend/src/App.tsx` va `style.css` ni audit qil. V36 CSS sinflarini real komponentlarga ehtiyotkorlik bilan ulang.
4. Avval eng yuqori qiymatli UI-only tajribalarni amalga oshir: Golden Pulse, Portal Transition, Starfall Moment, Rarity Reveal, Galaxy Map preview.
5. Keyin API/DB talab qiladigan funksiyalar uchun alohida kontrakt, migration, idempotency, rate-limit, abuse test va audit log rejasini tuz.
6. Backend funksiyasiz UIga ishlayotgandek ko‘rinish bermang. Barcha demo ma’lumotlar Preview deb belgilansin.
7. Telegram `initData` tekshiruvi, server-authoritative ledger, claim idempotency va mavjud xavfsizlikni saqla.
8. `npm install`, `npm run build`, backend testlari, worker testlarini ishga tushir. Natijalarni uydirma; bajarilmagan testni VERIFIED deb yozma.
9. 320/360/390px ekran, touch, reduced motion, offline/retry, loading/empty/error state test qil.
10. `CHANGELOG_UZ.md`, `docs/FEATURE_STATUS.md`, `NEXT_AI_HANDOFF.md` va README ni yangila. Yakunda bajarilgan va hali qilinmagan ishlarni aniq ajrat.

## 6. Qabul mezonlari

- Mavjud V35 imkoniyatlari regressiyasiz saqlangan.
- Yangi animatsiyalar asosiy tap va navigatsiyani sekinlashtirmaydi.
- Reduced-motion ishlaydi.
- Mukofot va inventar hech qachon faqat client state bilan tasdiqlanmaydi.
- Demo/preview va real funksiyalar farqi ko‘rinadi.
- Build va test natijalari haqiqiy log bilan qayd etiladi.
- ZIP ichida ushbu hujjat keyingi AI uchun birinchi o‘qiladigan topshiriq sifatida ko‘rsatilgan.

## 7. Muhim mahsulot tamoyili

GOLDEN EGG Notcoin/Hamster Kombat janridan tezkor, sodda, qayta kirishga undovchi loopni o‘rganadi, lekin o‘zining **oltin tuxum + galaktika + kashfiyot** dunyosini yaratadi. Boshqa o‘yinlarning nomi, dizayni, matni, ikonkalari yoki san’atini ko‘chirma. “WOW” — ko‘p effekt emas; aniq feedback, yoqimli progress, kashfiyot va adolatli mukofot.
