# GOLDEN EGG — NEXT AI HANDOFF (v26)

## Maqsad
Loyihani Notcoin/Hamster Kombat darajasidagi sodda, qayta kirishga undaydigan Telegram mini-o‘yin tajribasiga olib borish. GOLDEN EGG o‘zining oltin tuxum, uyg‘onish va sirli kolleksiya olamiga ega bo‘lsin. Eng muhim UX qoidasi: foydalanuvchi hech qachon chalkashmasin.

## Navigatsiya va axborot arxitekturasi
- **Bosh sahifa:** faqat bugungi tuxum, TAP, 10:00 taymer, uyg‘onish progressi, balans va uchta tezkor yo‘l. Keraksiz statistika va uzun ro‘yxatlar bu yerda bo‘lmasin.
- **Missiyalar:** 1) bugungi vazifalar, 2) yutuqlar, 3) mavsumiy sarguzashtlar, 4) tuxum kolleksiyasi. Har bir bo‘limda aniq holat: yangi / davom etmoqda / bajarildi / mukofot olindi.
- **Do‘stlar:** taklif havolasi, referal bosqichlari, kampaniyalar, klan yaratish va klan missiyasi.
- **Reyting:** haftalik, oylik, global, referal va klan reytinglari.
- **Hamjamiyat/DAO:** takliflar va maslahat ovozlari; haqiqiy token boshqaruvi deb ko‘rsatilmasin.
- **Profil:** level, rank, maxfiylik va hisob sozlamalari.
- Pastki navigatsiya 5–6 tadan ortiq asosiy bandga to‘lib ketmasin. Murakkab ichki bo‘limlar tegishli sahifada qoladi.

## O‘yin sikli
1. Har kuni bitta asosiy tuxum ochiladi.
2. Ochilgach, 10 daqiqalik TAP sessiyasi boshlanadi.
3. TAP animatsiyasi tez, sezgir va telefonni qizdirmaydigan bo‘lsin.
4. TAP bosqichlari: 0 — uyg‘onish; 100 — oltin nur; 500 — qobiq yoriqlari; 1,000 — sirli uyg‘onish vizual bosqichi.
5. Combo: 50 / 200 / 500 TAP kabi bosqichlar faqat vizual motivatsiya bo‘lishi mumkin. Server tasdiqlamagan bonusni GOLD/XP sifatida ko‘rsatish mumkin emas.
6. Sessiya tugagach, yakun ekrani ko‘rsatilsin: jami TAP, eng yuqori combo, ochilgan kosmetik bosqichlar va ertangi tuxumgacha vaqt.
7. Kunlik streak faqat server sanasi va serverdagi faoliyat asosida hisoblanishi kerak; localStorage qiymatiga ishonib mukofot bermang.

## WOW vizual tajriba
- Tuxumning idle holati: nafas olayotgandek yengil scale, sekin suzish, ichki oltin yaltirash.
- Tap holati: 80–120 ms siqilish, qisqa zarba halqasi, kichik zarrachalar, juda qisqa haptic.
- Combo bosqichlari: aura rangi/yorqinligi o‘zgarishi, katta lekin ixcham combo yozuvi.
- 100 TAP: ichki nur va halo kuchayadi.
- 500 TAP: qobiq ustida yorilish chiziqlari va yorug‘lik.
- 1,000 TAP: qisqa ekran chaqnashi, tuxum ochilish kinematikasi va kolleksiya preview.
- Animatsiyalar `prefers-reduced-motion` ni hurmat qilsin; past quvvatli telefonlarda zarrachalar soni kamaytiriladi.
- Har qanday katta effekt 1–2 soniyadan oshmasin va boshqaruvni to‘smasin.

## Kelajakdagi kontent — tartib bilan
### A. Tuxum turlari va evolyutsiya
Bronze → Silver → Gold → Crystal → Cosmic. Har biri alohida ko‘rinish, tovush, aura va kolleksiya predmetlariga ega. Yangi tuxum turi faqat aniq ochish sharti va tushunarli izoh bilan ko‘rsatilsin.

### B. Kunlik missiyalar
3 ta asosiy missiya: TAP sessiyasini yakunlash, kolleksiya progressi, do‘st/klan faolligi. Bir kunda 3–5 tadan ko‘p majburiy vazifa bermang. Missiya mukofotlari serverda tekshirilsin.

### C. Streak va kalendar
Kunlik kirish zanjiri, 7 kunlik kalendar, dam olish/uzilish qoidasi. Streak uzilganda jazolovchi UX emas, qaytish yo‘li ko‘rsatiladi. Server authoritative bo‘lsin.

### D. Kolleksiya va albom
Tuxum ichidan avatar ramkalari, tuxum skinlari, profil bezaklari, emote va fonlar. Har bir predmetning rarity darajasi, qayerdan olingani va duplicate qoidasi tushunarli bo‘lsin. Tasodifiy mukofot ehtimollari ochiq ko‘rsatilishi kerak.

### E. Klan va jamoa tadbirlari
Klan haftalik umumiy maqsadi, jamoaviy boss/tuxum, rollar, klan reytingi. Hozirgi klan API imkoniyatlarini buzmasdan, yangi endpoint va migrationlar alohida rejalashtirilsin.

### F. Mavsumiy voqealar
2–4 haftalik mavsum, aniq boshlanish/tugash sanasi, bepul yo‘l va kosmetik mukofotlar. Mavsum tugagach natijalar arxivda saqlansin. Vaqti kelmagan eventni faol deb ko‘rsatmang.

### G. Boss / katta tuxum
Haftalik hamjamiyat boss-tuxumi. Har bir o‘yinchi cheklangan hissasini qo‘shadi; umumiy progress serverda hisoblanadi. Bot/farm himoyasi va adolatli limitlar zarur.

### H. Do‘stlar va referral
Taklif bosqichlari: ro‘yxatdan o‘tish, birinchi sessiya, 3-kun qaytish, 7-kun qaytish. Har bosqich serverda tekshiriladi. Self-referral, ko‘p akkaunt va spamga qarshi himoya bo‘lsin.

## Mustahkamlash va xavfsizlik talablari
- Frontend localStorage faqat ko‘rinish/progress cache uchun; GOLD, XP, streak, referral va leaderboard server tomonidan tasdiqlansin.
- TAP endpoint rate-limit, sessiya ID, server timestamp, maksimal tezlik va replay himoyasiga ega bo‘lsin.
- Har bir mukofot ledger orqali atomar yozilsin; takroriy claim idempotent bo‘lsin.
- Kunlik reset UTC yoki belgilangan o‘yin vaqt mintaqasida yagona qoida bilan ishlasin va UI aniq ko‘rsatsin.
- Telegram `initData` serverda tekshirilsin. Faqat frontenddan kelgan user ID ga ishonmang.
- Mavjud migrations va API contractlarni tekshirmasdan o‘zgartirmang. Yangi migrationlar ketma-ket raqamlanib, rollback/backup ko‘rsatmasi bilan kelsin.
- Accessibility: katta tap target, kontrast, reduced motion, ekran o‘quvchi label.
- Performance: mobil-first, 60fps maqsad, CSS transform/opacity, asset lazy-load, animatsiya pause when hidden.

## Amalga oshirish tartibi (boshqa AI uchun)
1. Avval repo, README, API routes, DB schema va migrations ni tekshir.
2. Feature status jadvali tuz: implemented / UI-only / backend-needed / planned.
3. UX flow va mobile wireframe; bosh sahifani ortiqcha bloklardan himoya qil.
4. Avval vizual animatsiyalarni yakunla, keyin server API va DB o‘zgarishlarini alohida PR/commitga ajrat.
5. Har bir feature uchun unit/integration test, abuse test va mobile responsive test.
6. Build, lint, test va Cloudflare deploy preview tekshiruvlarisiz production tayyor deb e’lon qilma.
7. Demo yoki mock ma’lumotni real mukofot sifatida ko‘rsatma.

## v26 da qilingan ishlar
- Bosh sahifada TAP progressiga bog‘langan 4 bosqichli tuxum uyg‘onish paneli.
- Tuxumning 100 / 500 / 1,000 TAP ko‘rsatkichlarida vizual evolyutsiya holatlari.
- Missiyalar sahifasi bo‘limlari yanada tartibli nomlandi.
- Mavsumiy sarguzasht uchun alohida preview kartasi qo‘shildi.
- Bu vizual bosqichlar hozircha kosmetik; yangi GOLD/XP bermaydi va server mukofot tizimini o‘zgartirmaydi.

## Muhim cheklov
v26 frontend o‘zgarishlari production build bilan tasdiqlanmagan bo‘lsa, deploydan oldin `npm install`, `npm run build`, testlar va Cloudflare previewda tekshiring. Mavjud backend/DB o‘zgartirilmagan.


## V28 continuation
Start with `WOW_EXPERIENCE_BLUEPRINT_V28.md`. Prioritize particle constellation, shockwave, mission map and cosmetic egg evolution. Keep all reward eligibility server-side; do not turn local tap/combo state into GOLD or XP.


## V29 continuation
Read `docs/WOW_EXPERIENCE_BLUEPRINT_V29.md`. V29 adds bounded tap particles, a 10-tap golden shockwave and combo decay. Continue with original egg realms, awakening reveal and mission constellation. Keep all rewards server-authoritative.

## V31 — barcha yangi g‘oyalar uchun yagona tartib
Birinchi navbatda `docs/V31_ALL_FEATURES_MASTER_ROADMAP.md` ni o‘qi. Unda Cinematic Egg Opening, Living Universe, Legendary Drops, Mission Galaxy, Clan Wars, Secret Discoveries, Daily Expedition, World Egg Boss, Discovery Album, Streak Calendar va Seasonal Pass yagona navigatsiya hamda aniq bosqichlarga joylangan.

**Muhim:** bu funksiyalar V31 da to‘liq ishlab chiqildi degani emas. Hujjat — keyingi AI/dasturchi uchun mahsulot va texnik topshiriq. Avval mavjud kod/API/DB ni audit qil, status jadvalini yangila, so‘ng roadmapdagi bitta bosqichni amalga oshir. Hech qachon server tasdig‘isiz GOLD/XP yoki inventar item bermang.
