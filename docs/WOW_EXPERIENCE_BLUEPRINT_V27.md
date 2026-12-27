# GOLDEN EGG — WOW EXPERIENCE BLUEPRINT v27

Sana: 2026-12-26  
Maqsad: GOLDEN EGG'ni Notcoin/Hamster Kombat singari tez tushuniladigan, qayta kirishga undaydigan, ammo o‘zining sirli tuxum olamiga ega mini-o‘yinga aylantirish. Bu hujjat keyingi AI uchun aniq ijodiy topshiriq va amalga oshirish spetsifikatsiyasidir.

## Dizayn yo‘nalishi: “A living golden relic”
Tuxum oddiy emoji emas, tirik artefaktdek his qilinsin. Asosiy vizual til: qora obsidian fon, issiq oltin, oz miqdorda muz-ko‘k kosmik aksent, yumshoq volumetrik nur, nozik runalar. Har bir effekt qisqa, sezilarli va boshqaruvni to‘smasin.

## v27 da amalda qo‘shilgan
- Har tapda tuxumdan `+1` ko‘tariladi va zarba halqasi tarqaladi.
- 50/100/200/500/1000 chegaralarida milestone toast chiqadi.
- Toast 1.7 soniyada yo‘qoladi.
- Reduced-motion holatida animatsiyalar o‘chadi.
- Bu effektlar kosmetik. Yangi mukofot yoki iqtisodiy qiymat yaratmaydi.

## Keyingi AI qo‘shishi kerak bo‘lgan WOW tizimlari

### 1. Tap impact particle system
- Tuxum bosilganda 4–8 ta kichik oltin zarracha turli burchaklarga uchib, 350–650 ms ichida so‘nsin.
- Har zarracha DOM/SVG/CSS bilan yengil yaratilishi mumkin; har tapda katta canvas yoki og‘ir kutubxona ishga tushirma.
- Bir vaqtda maksimal zarracha soni cheklansin; tez tapda eski zarrachalar qayta ishlatilsin yoki kesilsin.
- `prefers-reduced-motion` yoqilgan bo‘lsa faqat rang/opacity feedback qolsin.

### 2. Combo rhythm
- Ketma-ket tap oralig‘i 600 ms dan kam bo‘lsa combo ritmi oshsin; uzoq tanaffusda vizual combo pasaysin.
- 10/25/50 ketma-ket tap: `WARMUP`, `FLOW`, `OVERDRIVE` kabi faqat vizual holatlar.
- Combo multiplierni GOLD/XP ga qo‘llama. UI da bu ko‘paytirgich mukofot emasligi aniq bo‘lsin.
- Ovoz qo‘shilsa default mute, foydalanuvchi yoqadi; Telegram WebApp audio cheklovlarini hisobga ol.

### 3. Tuxum evolyutsiyasi — ko‘rinish bosqichlari
- 0: Dormant — qoramtir oltin, sekin nafas.
- 100: Radiant — ichki nur va yumshoq halo.
- 500: Cracked — yoriqlar va ichki nur pulsatsiyasi.
- 1,000: Awakened — 1.2 soniyalik kinematik yorqinlashuv, so‘ng tinch “awakened” idle.
- Keyingi ko‘rinishlar: Bronze, Silver, Gold, Crystal, Cosmic. Har birida alohida rang palitrasi, runa, halo va ovoz identiteti.
- Hozirgi server `EggInfo` kontraktiga mos kelmaydigan yangi ma’lumotni uydirma; serverdagi real tuxum turi mavjud bo‘lmasa, “preview / coming soon” deb ko‘rsat.

### 4. “Rift Portal” mini-event (UI konsept)
- Home sahifasida asosiy TAP blokidan pastda ixcham portal kartasi.
- Portal ichida mavsumiy vizual mavzu, progress halqasi va “keyingi bosqich” preview.
- Hozircha faqat konsept/preview. Haqiqiy muddat, ishtirokchi soni yoki mukofotni serverdan olmasdan ko‘rsatma.
- Event backend tayyor bo‘lmasa tugma `Tez kunda` holatida, disabled bo‘lsin.

### 5. Secret egg collection / album
- Kolleksiya kartalari: tuxum skinlari, avatar ramkalari, profil fonlari, emote va runalar.
- Rarity: Common, Rare, Epic, Legendary, Mythic. Ranglar va vizual effektlar bilan ajrat.
- Har itemda “Qayerdan olinadi?” va “Olingan / Hali topilmagan” holati bo‘lsin.
- Item egallanganini faqat server tasdiqlasa “Olingan” deb ko‘rsat. Mock itemlarni “Preview” deb belgilash.
- Tasodifiy drop qo‘shilsa ehtimollar oldindan ochiq ko‘rsatilishi shart; yashirin lootbox mexanikasi qilma.

### 6. Daily expedition / missiya hikoyasi
- 3 ta qisqa missiya: TAP sessiyasini yakunlash, kolleksiyani ko‘rish, hamjamiyat faoliyati.
- Har missiyada aniq status: Yangi → Davom etmoqda → Bajarildi → Mukofot olindi.
- Faqat backend mavjud missiyalarini render qil; yangi UI missiyasi serverda yo‘q bo‘lsa mukofot bermasin.
- Hikoya matni: “Qadimiy xarita”, “Unutilgan ibodatxona”, “Kosmik tuxum” kabi original lore.

### 7. Weekly community boss egg
- Katta umumiy tuxum, server progress bar va klan hissasi.
- Faqat server endpoint va abuse limitlar tayyor bo‘lganda yoqilsin.
- Frontend progressni o‘zi hisoblamasin, soxta “global live” raqam ko‘rsatmasin.
- Boss mukofotlari ledger va idempotent claim bilan serverda yozilsin.

### 8. Audio/haptic polish
- Default holatda ovoz o‘chiq.
- Settings ichida alohida “SFX” va “Vibration” toggle.
- Qisqa, original, yumshoq UI tovushlari; mualliflik huquqi bilan himoyalangan o‘yin tovushlarini ko‘chirma.
- Haptic faqat qo‘llab-quvvatlangan qurilmada, foydalanuvchi ruxsatiga muvofiq; har tapda kuchli vibratsiya yo‘q.

### 9. Seasonal atmosphere
- Har mavsum uchun home fonida nozik ambient effekt: meteor, oltin chang, qor kristallari.
- 2–4 haftalik mavsum sanalari faqat backenddan.
- Mavsum tugagach natija arxivlanadi; eski mavsumni faol ko‘rsatma.
- Mobil batareyani tejash uchun animatsiya tab yashirilganda pauza qilinsin.

## Home sahifa tartibi
1. Header: brend, level, balansga kirish.
2. Tuxum arenasi: egg, tap, combo, taymer, uyg‘onish progressi.
3. Uchta balans ko‘rsatkichi.
4. Bitta ixcham “Rift Portal / Season” preview.
5. 3 ta tezkor yo‘l: Missiyalar, Do‘stlar, Reyting.
6. Uzun ma’lumot, admin, audit yoki murakkab statistikani home sahifaga olib chiqma.

## Motion & performance qoidalari
- Asosiy maqsad: 60fps, lekin animatsiya hech qachon inputni kechiktirmasin.
- Asosan `transform` va `opacity`; blur/box-shadow ni doimiy animatsiya qilma.
- Har bir effekt 0.15–1.8 soniya, idle animatsiyalar esa juda sekin.
- `prefers-reduced-motion` to‘liq hurmat qilinsin.
- `visibilitychange` yoki tab holatida ambient animatsiyalar pauza qilinsin.
- 320px ekran, notch/safe-area, Telegram Android/iOS webview tekshirilsin.
- Tap target kamida 44×44px.
- CSS `:has()` kabi yangi selektorlar ishlatilsa, Telegram WebView mosligini tekshir; kerak bo‘lsa class/state bilan almashtir.

## Ishonchlilik va adolat
- localStorage faqat animatsiya holati yoki cache; GOLD/XP/streak/referral/leaderboard mukofotlari uchun manba emas.
- Frontenddagi TAP counter hozircha vizual hisoblagich. Uni iqtisodiy qiymatga aylantirma.
- Barcha mukofotlar serverda tekshirilsin, ledger orqali atomar yozilsin, claim idempotent bo‘lsin.
- `initData` serverda tekshirilsin; frontend user ID ga ishonilmasin.
- Har bir yangi backend feature alohida migration, test, rate-limit va abuse-test talab qiladi.

## Boshqa AI uchun topshiriq
1. Repo va API contractlarni o‘qi; avval `NEXT_AI_HANDOFF.md`, `docs/ARCHITECTURE.md`, `docs/FEATURE_STATUS.md` bilan tanish.
2. v27 tap feedback kodini ko‘rib, mobil qurilmalarda tekshir.
3. Keyin yuqoridagi 1–9 tizimlarni navbat bilan implement qil; bir vaqtning o‘zida juda ko‘p feature qo‘shib UI ni chalkashtirma.
4. Backendga bog‘liq featurelarni UI-only preview sifatida belgilab tur; server tayyor bo‘lmaguncha real reward, timer yoki live count ko‘rsatma.
5. `npm run build`, mavjud testlar va responsive smoke-testni bajar. Test o‘tmasa xatoni yoz.
6. O‘zgargan fayllar, API/migration ta’siri, test natijasi va hali qilinmagan ishlarni handoff hujjatiga yoz.

## Qabul mezonlari
- Tap feedback tez va silliq.
- Combo va milestone faqat kosmetik.
- Reduced motion ishlaydi.
- 320px dan katta ekranlarda layout buzilmaydi.
- Backend mukofotlari o‘zgarmagan.
- Preview kontent real feature sifatida ko‘rsatilmagan.
- Build va test natijalari aniq qayd etilgan.
