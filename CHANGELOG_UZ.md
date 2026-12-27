## V98 — Deploydan oldingi tekshiruv (2026-12-27)
- Tuzatildi: ilova yopilayotganda yuborilgan taplar yo‘qolmasligi uchun `/api/coins` so‘rovi `keepalive` bilan ketadi.
- Tekshirildi: testlar, baza sxemasi va migratsiyalar mosligi, esbuild bilan yig‘ish va brauzerda 5 bo‘lim (soxta API, soxta ikonkalar).
- Tekshirilmagan: haqiqiy `npm run build` (tarmoq yo‘q) va telefonda Telegram ichida sinov.

## V93 — Yakuniy statik tekshiruv (2026-12-27)
- Tuzatildi: Echo Hunt xabari (“Bugungi signal topildi …”) 10 tilga tarjima qilindi.
- Tekshirildi: CSS qavslari balansda; noto‘g‘ri hex ranglar yo‘q; Telegram xavfsiz-zona o‘zgaruvchilari fallback bilan; barcha tarjima qatorlari 10 ta til ustunida; takroriy/ziddiyatli tarjimalar yo‘q; tokenlar kodda yo‘q; DEV_AUTH faqat localhost’da.
- Tekshirilmagan: frontend build (npm registry yo‘q, lucide-react o‘rnatilmagan) va brauzer/telefon ko‘rinishi.
- Build xato bersa, birinchi tekshiriladigan joy: `frontend/src/fx/Fx.ts` ichidagi lucide-react importlari.

## V92 — Zamonaviy ikonkalar va tuxum dizayni (2026-12-27)
- Barcha belgilar endi zamonaviy chiziqli ikonkalar (lucide-react): tugmalar, tablar, yutuqlar, lig va olamlar.
- Bosh tuxum: bolalarcha chizilgan chiziqlar olib tashlandi, toza yorug‘lik chizig‘i qo‘shildi.
- Emoji qolmadi (kod, UI, hujjat va test).
- Tekshiruv: testlar 42/42; ikonka renderi Node’da sinaldi. Frontend build va telefonda ko‘rinish hali tekshirilmagan.

## V91 — Professional ikonkalar, matn xatosi tuzatildi (2026-12-27)
- Tuzatildi (jiddiy): oddiy matn har bir harf orasida bo‘linib, har biri oldiga bo‘sh ikonka qo‘shilardi. Sabab: bo‘sh kalit regex'da bo‘sh moslik berardi. Endi matn o‘zgarmaydi.
- Emoji ikonkalar o‘rniga yassi, bitta rangli, gradientsiz va porlashsiz piktogrammalar ishlatiladi (`fx/Fx.ts`).
- Mapping'ga yo‘q bo‘lgan geometrik belgilar (▲ ▼ ● ○ ◉ ▣ ◑ ◓ ◍ ◎ ◭ ◮ ▰ ▱ ◈ ⌬) qo‘shildi, shuning uchun ular matn sifatida chiqmaydi.
- Hujjat va testdagi emojilar olib tashlandi (Menyu tugmasi, test kiritmasi).
- Ma’lum cheklov: `◐` belgisi bir nechta joyda (avatar, daraja, bomba) bitta ikonkaga bog‘langan; keyingi bosqichda ajratiladi.
- Tekshiruv: testlar 42/42; haqiqiy `Fx.ts` Node’da sinaldi. Frontend build hali tekshirilmagan.

## V90 — Echo Hunt backend, qotishlarni kamaytirish (2026-12-27)
- Echo Hunt serverga ulandi: kunlik signal bir marta topiladi, hikoya parchasi faqat topilgandan keyin serverdan keladi. Migratsiya `0012_echo.sql`.
- Echo Hunt mukofotsiz: GOLD, XP va ledger o'zgarmaydi. Bir vaqtda kelgan so'rovlar ham bitta yozuv yaratadi.
- Testlar: Echo Hunt uchun 1 ta yangi test (jami 42/42).
- API so'rovlariga 15 soniyalik vaqt chegarasi: tarmoq osilib qolsa, yuklanish abadiy to'xtamaydi va sinxronizatsiya qulflanmaydi.
- Arcade tuxum ochilish taymeri komponent yopilganda tozalanadi.
- Ilova fonga o'tganda barcha animatsiyalar pauza qilinadi.
- Tekshirilmagan: frontend `npm run build` (bu muhitda npm registry yo'q) va haqiqiy Android WebView'da sinov.

# GOLDEN EGG — UI yangilanishi v24

## V89
- Airdrop oynasiga TON Connect hamyon ulash. Token hali chiqarilmagani yozib qo‘yildi.

## V88
- Tuxum evolyutsiyasi (bosh ekranda keyingi bosqich), Galaktika bo‘limi, kashfiyotlar va yaratuvchi statistikasi.

## V87
- Bajarilgan yutuqlar va erishilgan ligani taklif havolasi bilan ulashish.

## V86
- O‘yinchi davlatini o‘zi tanlaydi (bayroq bilan), vatandoshlarni taklif qiladi. Reyting ikki bo‘lim: Liga va Davlatlar. IP orqali aniqlash olib tashlandi.

## V85
- Reyting bo‘limiga davlatlar reytingi qo‘shildi.

## V84
- Referal: do‘st 2 xil kunda o‘ynagandan keyin hisoblanadi. API xato va sekin so‘rov logi. Tap himoyasi testlari. GitHub CI (build va D1 migratsiya).

## V83
- Qorong‘i obsidian dizayn, emojilar o‘rniga qora belgilar, 4 ta yangi daromad kartasi, airdrop tayyorligi foizi, silliqlik uchun blur o‘chirildi.

## V82
- Tuzatildi: so‘rov ketayotganda boshqa bo‘limga o‘tilsa, oxirgi taplar yo‘qolmaydi. Liga nomlari ru/en tillarida tarjima qilindi.

## V81
- Bosh ekran soddalashtirildi: Qora olov va Qora quti “Kuchaytirish” oynasiga o‘tdi.

## V80
- Eski XP ligasi kartasi va bo‘sh XKM katagi olib tashlandi, Do‘stlar sahifasida tanga mukofoti yozildi.

## V79
- Tuzatildi: tap yo‘qolishi, band paytda bosilgan xarid, sovg‘a ochishdagi to‘qnashuv. Liga yozuvlari uz/ru/en, bosh sahifadan ligaga o‘tish.

## V78
- Klan sovg‘a qutilari (haftalik), referal mukofoti oshirildi, liga va airdrop shartlari 6 oyga moslab qiyinlashtirildi.

## V77
- Reyting ligalarga o‘tdi (Bronza, Kumush, Oltin, Platina, Olmos, Qora ajdar), liga rangidagi tuxumlar va o‘rningiz.

## V76
- Airdrop oynasi uch bo‘limga ajratildi: Vazifalar, Do‘stlar, Klanlar.

## V75
- Qora zanjir: faol do‘st uchun taklif qilgan +5000, do‘st +2500; har 5 faol do‘stga +25000.

## V74
- Kanal va guruh obunasi tekshiriladi, har biri uchun bir marta +5000 tanga.

## V73
- Rasmiy kanal va guruh tugmalari (Airdrop oynasi), admin ID sozlandi.

## V72
- Haftalik klanlar jangi (tangalar bo‘yicha), taklif zinasi (3/10/25 do‘st: tuxum ranglari), natijani ulashish.

## V71
- Qora olov: kuniga 3 marta, 100 ta tap x5 va energiyasiz. Qora quti: har 500-tapda katta bonus.

## V69 — obsidian dizayn
- To‘liq ekran, yopishdan oldin tasdiq, qora ikonkalar va tugmalar, combo olovi, daraja oshganda effekt, “yo‘qligingizda yig‘ildi” oynasi.

## V52 — bot menyusi va premium ko‘rinish
- Bot: tugmali menyu, profil kartasi, kunlik tuxum, top-10, taklif, liga, qoidalar (uz/ru/en; boshqa tillarda menyu inglizcha). `/setup` ni qayta oching.
- Ilova: yulduzli fon, oltin yaltiroq sarlavha, bosiladigan tugmalar.

## V51 — bepul tarif va ommaga chiqish
- Boss faqat mukofot chegaralarida (50/200/500/1000) serverga yuboriladi.
- Reyting keshi, `app_open` kuniga bir marta.
- Xato bo‘lsa oq ekran o‘rniga “Qayta urinish”; tap paytida Mini App surilib yopilmaydi.

## V50 — xatolar tuzatildi, deployga tayyorlandi

- 39 ta tarjimasiz matn (Meteor, Rift Run, tuxum ochilishi, missiya, server xatolari) 10 tilga qo‘shildi: `i18n/s4.ts`.
- Kampaniyalar endi Do‘stlar ochilganda yangilanadi; kolleksiya Vazifalar ochilganda yangilanadi.
- Omad g‘ildiragi sahifa yangilangach ham bugungi ko‘rinishda turadi.
- Workers’da so‘rovlararo promise kutish olib tashlandi (`setup.ts`); /setup Telegram uzilishida yiqilmaydi.
- Ism o‘zgarmasa bazaga yozilmaydi (D1 kvotasi tejaladi).
- `npm test`, Node >=22 va lock fayllar qo‘shildi.

## V46 — 10 ta til

- English, Русский, O‘zbekcha, Español, فارسی, العربية, Bahasa Indonesia, Português, Türkçe, Tiếng Việt.
- Til almashtirgich tepa o‘ng burchakda; tanlov qurilmada saqlanadi.
- Birinchi kirishda Telegram tili olinadi (ro‘yxatda bo‘lmasa English).
- Fors va arab tillarida o‘ngdan-chapga ko‘rinish.
- Tarjimalar: `frontend/src/i18n/`. Bot /start va /help javoblari ham 10 tilda (Telegram tili bo‘yicha). Menyu tugmasi: Golden Egg (yangilash uchun /setup ni qayta oching).

## V45
- Yarim tunda yulduz changi ikki marta hisoblanishi tuzatildi.
- Boss/kometa tantanalari endi tapni to‘smaydi va o‘zi yopiladi.

## V44
- Shaxta: 5 ta kuchaytiriladigan karta va passiv daromad (3 soatgacha), Oltin yomg‘ir mini-o‘yini. Valyuta: yulduz changi (mahalliy, GOLD emas).

## V43
- Boss mukofoti serverda: 20/50/100/200 GOLD, kuniga bir marta; sekundiga 10 tap chegarasi. Migration 0009.

## V42
- O‘yin markazi (6 bo‘lim), kunlik sirli kod, 8 ta karta kolleksiyasi. Faqat frontend, mukofot bermaydi.

## V41
- Boss jangi (4 boss), uchuvchi kometa, omad g‘ildiragi (tuxum ko‘rinishi), sirli sandiq. Faqat frontend, mukofot bermaydi.

## V40
- Ligalar (Bronza → Afsona): server XP asosida, yangi ligada tantana. Mukofot bermaydi. Chegaralar: 0 / 500 / 1500 / 4000 / 10000 XP.

## V39
- Tap uchqunlari, Fever rejimi, 6 ta kunlik missiya va konfetti (PREVIEW). Reja: docs/V39_NEXT_AI_UZ.md.

## V38.5
- Kampaniya boshlanish/tugash vaqti SQLite formatida ham to‘g‘ri ishlaydi.

## V38.4
- Animatsiya: To‘liq / Kam / O‘chiq; yashirin oynada pauza.
- Vibratsiya standart holatda o‘chiq (Profildan yoqiladi).
- Vazifa va takliflar yuklanayotganda “yo‘q” deb ko‘rsatilmaydi.
- Xato xabarida “Qayta urinish” tugmasi.

## V38.3
- Kosmik sayohat (PREVIEW): Meteor Catch, Rift Run, Constellation Story + Grand Discovery, Golden Reveal, Relic Forge, Star Mail, Orbital Streak.
- Egg Core Aura (combo 10/25/50) va animatsiyalarni o‘chirish sozlamasi.

## V38.2
- 320px ekranda pastki menyudagi “Profil” kesilmaydi.
- Nusxalash rad etilsa, havola qo‘lda nusxalash uchun ko‘rsatiladi.
- Admin paneli keyingi so‘rovdagi xato tufayli yashirinmaydi.
- Cosmic Weather (PREVIEW).

## V38.1
- Silver/Golden tuxumni tanlash tugmalari qo‘shildi (avval faqat bronza ochilardi).
- 00:00 UTC dan keyin TAP hisobi va taymer yangilanadi.
- Combo ko‘paytmasi tez bosganda kamayib ketmaydi.
- Reyting xatosida cheksiz “Yuklanmoqda” yo‘qoldi.
- Token atrofidagi bo‘shliq Mini App kirishini buzmaydi.
- localStorage bloklansa ham ilova ochiladi.
- Meteor Catch (PREVIEW).


## Asosiy ekran
- Bosh sahifa ortiqcha bloklardan tozalandi.
- Ekran markazida katta tuxum va TAP rejimi joylashdi.
- GOLD, XP va takliflar soni ixcham ko‘rsatkichlarga aylantirildi.
- Vazifalar, do‘stlar va reytingga tezkor yo‘llar qoldirildi.

## Kunlik TAP rejimi
- Kuniga bitta tuxum server orqali ochiladi.
- Tuxum ochilgandan keyin 10 daqiqalik TAP sessiyasi boshlanadi.
- Tuxumni bosganda hisoblagich oshadi va telefon vibratsiyasi ishlaydi (qo‘llab-quvvatlansa).
- Sessiya boshlanish vaqti hamda TAP soni shu UTC kun uchun brauzerda saqlanadi.
- Muhim: TAP hisoblagichi hozircha faqat o‘yin faolligi. U GOLD yoki XP bermaydi. Mukofotlar server qoidalari bilan beriladi.

## Sahifalar
- Kolleksiya Vazifalar sahifasiga ko‘chirildi.
- Faol kampaniyalar Do‘stlar sahifasiga ko‘chirildi.
- Bosh sahifada faqat asosiy o‘yin, balans va asosiy navigatsiya qoldi.

## Tekshiruv
- TypeScript tekshiruvi bajarishga urunildi, ammo npm paketlari mavjud emas va npm install vaqt chegarasidan oshdi. Shu sababli to‘liq Vite production build tasdiqlanmadi.
\n\n## v26 — tartibli sarguzasht va tuxum evolyutsiyasi\n- TAP bosqichlariga bog‘langan vizual tuxum uyg‘onish paneli qo‘shildi.\n- Missiyalar sahifasiga aniq bo‘limlar va mavsumiy sarguzasht preview qo‘shildi.\n- Backend mukofotlari, balans va DB o‘zgartirilmadi.\n

## v27 — WOW feedback (2026-12-26)
- Har TAP uchun qisqa zarba halqasi va `+1` pop animatsiyasi.
- 50/100/200/500/1,000 bosqichlarida vaqtinchalik milestone xabari.
- Reduced-motion qo‘llab-quvvatlashi; iqtisodiyot va backend o‘zgarmadi.
- Keyingi AI uchun batafsil WOW blueprint qo‘shildi: `docs/WOW_EXPERIENCE_BLUEPRINT_V27.md`.


## V28 — Cinematic WOW polish
- Tap ritmiga asoslangan kosmetik combo indikatori va har 25 tapda vizual milestone xabari qo‘shildi.
- Arena uchun oltin/binafsha ambient yorug‘lik, yulduzcha harakati va bosishdagi micro-interaction qo‘shildi.
- Yangi AI uchun `docs/WOW_EXPERIENCE_BLUEPRINT_V28.md` yaratildi: original missiyalar, egg evolution, portal, collection, community boss, UX/performance va xavfsiz backend qoidalari.
- GOLD/XP va server mukofotlari o‘zgartirilmadi; combo va tap effektlari faqat vizual.


## V29 — Particle constellation & golden shockwave
- Har tapda cheklangan 8 zarrachali yulduz burst animatsiyasi qo‘shildi.
- Har 10-tapda oltin shockwave va arena pulse qo‘shildi.
- Combo indikatori pauzadan keyin avtomatik so‘nadi.
- `docs/WOW_EXPERIENCE_BLUEPRINT_V29.md` keyingi AI uchun yangi realm tuxumlari, missiya xaritasi, daily expedition, community boss va UX topshiriqlarini belgilaydi.
- Barcha yangi effektlar vizual; GOLD/XP mukofotlari o‘zgarmadi.


## v30 — Nebula WOW layer (2026-12-26)
- Portal orbitlari, runa yaltirashi, energiya halqalari, tuxum halosi va combo mikroanimatsiyalari qo‘shildi.
- 100/500/1,000 TAP bosqichlarining kosmetik aura effektlari kuchaytirildi.
- Reduced-motion va kichik ekranlar uchun cheklovlar qo‘shildi.
- Yangi realm, constellation quest, daily expedition, world boss va discovery album g‘oyalari keyingi AI uchun batafsil hujjatlashtirildi.
- API, DB va mukofot mantig‘i o‘zgartirilmadi.


## V31 — Barcha funksiyalar tartibli reja sifatida jamlandi
- Cinematic Egg Opening, Living Universe, Legendary Drops, Mission Galaxy, Clan Wars va Secret Discoveries bitta master roadmapga kiritildi.
- Daily Expedition, World Egg Boss, Discovery Album, Streak Calendar va Seasonal Pass ham qo‘shildi.
- Navigatsiya 6 ta asosiy bo‘lim bilan cheklangan; murakkab tizimlar o‘z sahifalariga joylashtirilgan.
- UX, server-authoritative mukofotlar, xavfsizlik, feature flags, bosqichlar va qabul mezonlari hujjatlashtirildi.
- Bu relizda backend/API/DB funksiyalari amalga oshirilmadi; yangi funksiyalar keyingi ishlab chiqish uchun tartibli spetsifikatsiya.


## V32 — WOW Visual Pack
- Mavjud UI uchun CSS-only galaktik fon, glow, shimmer, card feedback va arena yulduz effektlari qo‘shildi.
- Backend, DB, auth va reward mantiqlari o‘zgartirilmadi.
- Yangi Star Trail, Echo Hunt va boshqa missiya g‘oyalari keyingi AI uchun hujjatlashtirildi.
- Build/test bu paketni tayyorlashda ishga tushirilmagan.


## V33 — tartiblangan to‘liq WOW va AI handoff paketi (2026-12-26)
- V32 visual pack saqlandi; CSSdagi noto‘g‘ri 5 belgili rang yozuvi tuzatildi.
- Star Trail, Echo Hunt, Combo Constellation, Realm Rift, Clan Starfall va Egg Memory uchun passiv reusable CSS komponent stillari qo‘shildi.
- `docs/V33_MASTER_PLAN_UZ.md` — oltita feature, UX, server talablari va qabul mezonlari uchun yagona master hujjat.
- `docs/V33_AI_EXECUTION_ORDER_UZ.md` — keyingi AI uchun bosqichma-bosqich ish tartibi.
- `0_BOSHLASH_QOLLANMA.md` va `NEXT_AI_HANDOFF.md` birinchi o‘qish tartibi bilan yangilandi.
- Bu bosqichda oltita feature backendda ishga tushirilmadi; ular spec-only. Build/test/deploy natijasi tasdiqlanmagan.


## V34 — interaktiv galaktika va discovery WOW pack (2026-12-26)
- Bosh sahifaga Echo Hunt sirli signal/lore preview qo‘shildi.
- Combo 1 dan yuqori bo‘lganda yulduz turkumi animatsiyasi ko‘rsatiladi.
- Missiyalar sahifasiga 3 bosqichli Star Trail, besh olamli Realm Rift preview va Egg Memory galereyasi qo‘shildi.
- Friends/Klan sahifasiga Clan Starfall yulduz yomg‘iri previewi qo‘shildi.
- Mobil responsive va reduced-motion qoidalari kengaytirildi.
- Backend/API/DB va reward iqtisodiyoti o‘zgartirilmadi; yangi funksiyalar preview yoki vizual holat.
- Frontend build VERIFIED emas: dependency o‘rnatilmagan; npm install vaqt chegarasidan oshdi. Batafsil: `docs/V34_VISUAL_WOW_HANDOFF_UZ.md`.

## V35 — Tartibli WOW imkoniyatlari (2026-12-26)
- V34 da qo‘shilgan barcha vizual imkoniyatlar uchun yagona navigatsiya xaritasi yaratildi.
- `docs/V35_READ_FIRST_UZ.md` qo‘shildi: qaysi funksiya qaysi sahifada, qaysi biri preview va keyingi AI nima qilishi kerakligi aniq yozildi.
- `NEXT_AI_HANDOFF.md` V35 bo‘yicha majburiy bajarish tartibi bilan yangilandi.
- Yangi imkoniyatlar mavjud navigatsiya bo‘limlariga mantiqan guruhlandi; keraksiz yangi menyu yoki takroriy tugmalar qo‘shilmasligi belgilandi.
- Backend ulanmagan funksiyalar real mukofot/inventar/progress sifatida ko‘rsatilmasligi qat’iy belgilandi.
- Worker, API, DB migration va GOLD/XP mukofot mantig‘i o‘zgartirilmadi.

## V36 — WOW Expansion Pack
- Yangi original animatsiya, missiya va UX konseptlari `docs/V36_WOW_EXPANSION_NEXT_AI_UZ.md` ga yozildi.
- `style.css` oxiriga UIga ulash uchun reusable V36 WOW CSS toolkit qo‘shildi.
- Backend/DB/economy o‘zgartirilmadi; V36 UI/UX handoff bosqichi.

## V37 — Ultimate WOW World Expansion
- Barcha yangi g‘oyalar bitta tartibli master hujjatga birlashtirildi: `docs/V37_ULTIMATE_WOW_MASTER_UZ.md`.
- Mystery Egg, Treasure Hunt, Void Eater Boss Battle, Golden Universe, Secret Dimensions va Personal Hangar konseptlari qo‘shildi.
- Navigatsiya, statuslar, mission turlari, xavfsizlik talablari va bosqichma-bosqich implementatsiya tartibi aniqlandi.
- `style.css` ga qo‘shimcha V37 adventure effektlari qo‘shildi; UIga ulash va test keyingi AI vazifasi.


## V38 — Cosmic WOW expansion (2026-12-26)
- Keyingi AI uchun yangi original WOW konseptlari, animatsiya timinglari, UX qoidalari va xavfsiz amalga oshirish tartibi qo'shildi.
- Frontend CSS'ga vizual-only micro-interaction polish qo'shildi; backend, DB va reward logic o'zgartirilmadi.
- Barcha yangi o'yin konseptlari server integratsiyasigacha PREVIEW sifatida qaraladi.

## V38.1 — Golden Reveal, Meteor Catch, Keyingi missiya (2026-12-26)
- Tuxum ochilishi: 4 bosqichli animatsiya (yoriq → energiya tortilishi → yorug‘lik → natija). Natija kartasida faqat server javobidagi GOLD/XP ko‘rsatiladi; server javobigacha "Server tasdiqlamoqda…" turadi. "O‘tkazib yuborish" va "Davom etish" tugmalari bor. Motion Off va reduced-motion’da animatsiya o‘tkazib yuboriladi.
- Meteor Catch (PREVIEW): Missiya tabida 20 soniyali reaksiya mashg‘uloti, Oddiy/Sekin rejim, mahalliy "Eng yaxshi" natija. GOLD/XP bermaydi, serverga so‘rov yubormaydi.
- Missiya tabida "KEYINGI MISSIYA" kartasi: bitta aniq tavsiya.
- Sahifa va kartalar uchun kirish animatsiyasi (tab almashganda). Motion Off/reduced-motion’da o‘chadi.
- Backend, DB, migration, GOLD/XP va token qoidalariga o‘zgartirish kiritilmadi.
- Yangi matnlar hozircha faqat o‘zbekcha; boshqa tillarga tarjima keyingi bosqichda.

## V38.2 — Rift Run, to‘liq tekshiruv va deploy tayyorligi (2026-12-26)
- Rift Run (PREVIEW): "Sir" bo‘limida portal kodini eslab ketma-ket bosish mashg‘uloti. Mahalliy, GOLD/XP yo‘q, serverga so‘rov yo‘q. Eng yaxshi natija faqat shu qurilmada saqlanadi.
- Tuzatildi: Golden Reveal'da o‘tkazib yuborilgandan keyin bosqich matni; Meteor halqasi "Oddiy" va "Motion Low" rejimlarida vaqtini saqlaydi.
- Tekshiruv: bundle (esbuild) — muvaffaqiyatli; SSR render (Reveal, Meteor, Rift Run, Missions, Hub) — xatosiz; Worker testlari (node --test) — 31/31.
- Backend, Worker, DB, migration, GOLD/XP va token qoidalariga o‘zgartirish kiritilmadi.

## V38.3 — Brauzer sinovi bo‘yicha tuzatishlar (2026-12-26)
- Meteor nishoni bosishda siljimaydi: markazlashtirish `transform` o‘rniga alohida `translate` xususiyatida. Global `button:active` qoidasi endi nishonni buzmaydi.
- O‘yin kartalari (Meteor, Rift Run) hover paytida ko‘tarilmaydi.
- Meteor nishonining bosiladigan maydoni kattalashtirildi (vizual o‘zgarmadi).
- Brauzer testi qo‘shildi: `tests/browser/e2e-mocked.js` (SITE_DIR, CHROME_PATH muhit o‘zgaruvchilari bilan).

## v94 — tekshiruv va tuzatishlar
- Bo'sh (ko'rinmas) ikonkalar to'ldirildi: Fx xaritasidagi bo'sh va takror kalitlar olib tashlandi, yangi belgilar qo'shildi (⬥ ⬢ ⬡ ⊛ ⬣).
- Noto'g'ri ikonkalar tuzatildi: profil avatari, sandiq, "kun chempioni" va Afsona ligasidagi bomba belgisi o'rniga mos belgilar qo'yildi.
- Silliqlik: TapHome sessiyasi har soniyada butun ekranni qayta chizmaydi; navbatdagi amallar (xarid, kunlik mukofot) endi yo'qolmaydi; Mine har 3 soniyada saqlaydi va hisoblaydi.
- App: kun tekshiruvi 15 soniyada bir marta; referal havolasi bo'lmasa "null/undefined" havola ketmaydi; ishlatilmagan importlar olib tashlandi.
- Leagues: xatoda sahifa to'liq qayta yuklanmaydi, "qayta urinish" ishlaydi; davlat nomlari keshlandi.
- Bot: liga belgilari emoji bo'ldi; o'yinchi belgisi "◀" (test yangilandi).
- CSS: klan va do'stlar bo'limlari uchun yetishmayotgan uslublar qo'shildi.
- Ochiq qoldi (egasi hal qiladi): bot /league XP bo'yicha, ilova ligasi tanga bo'yicha hisoblaydi.

## v95 — silliqlik va tezlik
- O'yin maydonidagi yulduzlar foni endi transform bilan siljiydi (oldin background-position bilan butun maydonni har kadrda qayta chizardi).
- Ikonkalarning pulsatsiyasi faqat transform bilan ishlaydi (filter animatsiyasi olib tashlandi).
- Portal runlari faqat shaffoflik bilan animatsiya qilinadi; yorug'lik statik filtr bilan.
- Tap paytida har bir bosishda localStorage ga yozish olib tashlandi: hisoblagich xotirada, sekundiga bir marta va ilova yopilganda saqlanadi.
- Ilova yashirilganda (visibilitychange) ham hisoblagich saqlanadi.
