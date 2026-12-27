# GOLDEN EGG V32 — WOW VISUAL PACK & NEXT-AI BRIEF

## Vazifa chegarasi
V32 — bu mavjud loyihaga qo‘shilgan **vizual va mahsulot g‘oyalari paketi**. Asosiy vazifa: Notcoin/Hamster Kombat janridagi tez tushuniladigan, yoqimli, qayta kirishga undaydigan tajriba. Biroq GOLDEN EGG o‘zining tuxum, galaktika va kashfiyot identitetini saqlaydi.

**Bu bosqichda backend, DB, balans, GOLD/XP, referral, auth yoki claim qoidalari o‘zgartirilmagan.** CSS animatsiyalar mukofot yoki progress bermaydi.

## V32 da qo‘shilgan vizual effektlar
- Tungi galaktika foniga yumshoq rang qatlamlari va yengil yulduz siljishi.
- Brand belgisi uchun oltin puls va yaltirash.
- Asosiy tugmada yorug‘lik sirpanishi va bosish feedbacki.
- Kartochkalarda hover/press ko‘tarilish, yengil nur va chegaraning jonlanishi.
- Missiya qatorida ikonka reaksiyasi va bajarilgan holatning yumshoq ajralib turishi.
- Pastki navigatsiyada faol bo‘limga glow va bosish feedbacki.
- Tap arenada yengil yulduz maydoni, sarlavhada aura.
- Toast/milestone paydo bo‘lishida qisqa kirish animatsiyasi.
- `prefers-reduced-motion` va kichik ekranlar uchun yengillashtirish.

## Yangi original missiya g‘oyalari — keyingi AI amalga oshirsin
Bular hozircha **dizayn/mahsulot taklifi**, faol backend funksiyasi emas.

### 1. STAR TRAIL — 3 bosqichli kunlik yo‘l
1. Portalga kir — bugungi tuxumni ko‘r.
2. TAP sayohatini yakunla — server tasdiqlagan sessiya.
3. Albomni tekshir — kolleksiya yangilanishini ko‘r.
Har qadamda progress va holat; kunlik majburiy zanjir 3 qadamdan oshmasin.

### 2. ECHO HUNT — yashirin signal
Kun davomida olam fonida bir marta ko‘rinadigan yulduz belgisi. Uni bosish kichik lore parchasini ochadi. Har kuni yangi hikoya bo‘lagi; topilma backend tomonidan tasdiqlanmaguncha albomga yozilmaydi. Belgilar tashqi havola yoki shaxsiy ma’lumot talab qilmasin.

### 3. COMBO CONSTELLATION — combo yulduz turkumi
Tap combo o‘sgan sari arenadagi yulduzlar bir-biriga ulanib, turkum shakllantiradi. Bu faqat vizual feedback; GOLD/XP bonusini anglatmaydi. Combo uzilganda turkum sekin tarqaladi, jazolovchi xabar ko‘rsatilmaydi.

### 4. REALM RIFT — olamlar orasidagi portal
Bronze Grove, Silver Tides, Golden Citadel, Crystal Expanse va Cosmic Rift uchun alohida rang, fon, zarracha va tuxum ko‘rinishi. Hozircha preview; ochilganlik va tanlash huquqi faqat server ma’lumotidan olinadi.

### 5. CLAN STARFALL — jamoaviy yulduz yomg‘iri
Klan a’zolari umumiy maqsadga hissa qo‘shganda umumiy osmon xaritasida yulduzlar yonadi. Hissa va yakuniy natija serverda hisoblanadi. Yangi clan API/migration alohida texnik ish sifatida bajarilsin.

### 6. EGG MEMORY — tuxum xotiralari
O‘yinchining oldingi kosmetik topilmalari, realm tarixi va lore parchalaridan shaxsiy galereya. Har bir topilmada olingan sana, manba va rarity ko‘rsatiladi. Demo ma’lumot real inventar sifatida ko‘rsatilmasin.

## Animatsiya sifati va qulaylik talablari
- Asosiy tap tugmasi har doim birinchi o‘rinda; effektlar bosishni to‘smasin (`pointer-events:none`).
- Tap feedback 80–140 ms, oddiy transition 150–250 ms, katta reveal 2–4 soniya va Skip bilan.
- Particle soni cheklangan; doimiy canvas yoki og‘ir WebGL qo‘shish shart emas.
- Tab yashirilganda uzoq animatsiyalar to‘xtasin; timer/listenerlar cleanup qilinsin.
- `prefers-reduced-motion` hurmat qilinsin.
- 320px ekran, past quvvatli Android va Telegram WebView tekshirilsin.
- Sound/haptics default OFF; foydalanuvchi sozlamadan yoqadi.
- Rang/animatsiya yagona status indikatori bo‘lmasin; matnli holat ham bo‘lsin.

## Keyingi AI uchun aniq topshiriq
1. `README.md`, `NEXT_AI_HANDOFF.md`, `docs/V31_ALL_FEATURES_MASTER_ROADMAP.md` va V27–V32 WOW hujjatlarini o‘qi.
2. Avval mavjud `App.tsx`, `style.css`, API route va DB schema ni audit qil.
3. V32 CSS qo‘shimchasini mavjud dizayn bilan solishtir; kerak bo‘lsa konfliktlarni tuzat, eski effektlarni olib tashlama.
4. Star Trail va Echo Hunt uchun mavjud API yetarliligini tekshir. Yetarli bo‘lmasa, UI ni “reja” deb ko‘rsat va kerakli backend kontrakt/migration/testni hujjatlashtir.
5. Har bir missiya progressi va mukofoti serverdan kelishi shart.
6. Cinematic Egg Opening faqat server muvaffaqiyatli javobidan keyin natijani namoyish qilsin.
7. `npm run build`, backend testlari va worker testlarini real ishga tushir; bajarilmagan testni muvaffaqiyatli deb yozma.
8. O‘zgartirilgan fayllar, build/test natijalari va qolgan ishlarni `CHANGELOG_UZ.md`, `docs/FEATURE_STATUS.md`, `NEXT_AI_HANDOFF.md` da yangila.

## Qat’iy xavfsizlik va halollik
- Frontend tap/combo/localStorage/client clock mukofot huquqini isbotlamaydi.
- GOLD/XP/inventar/streak/referral/leaderboard server-authoritative bo‘lsin.
- Telegram `initData` tekshiruvi saqlansin.
- Ledger atomar va claim idempotent bo‘lsin.
- Pullik tasodifiy mukofot, qimor, real pul daromadi yoki cash-out va’dasi qo‘shilmasin.
- Notcoin/Hamster Kombatdan faqat janr ilhomi; ularning nomi, UI, art yoki matni ko‘chirilmasin.

## V32 fayl o‘zgarishlari
- `frontend/src/style.css` — oxiriga V32 CSS-only WOW layer qo‘shildi.
- `docs/WOW_EXPERIENCE_BLUEPRINT_V32.md` — ushbu hujjat.
- `docs/NEXT_AI_HANDOFF_V32.md` — keyingi AI uchun ixcham topshiriq.
- `CHANGELOG_UZ.md` — V32 qaydi.
