# GOLDEN EGG V38 — COSMIC WOW EXPANSION
## Yangi tajriba, animatsiya va o'yin g'oyalari uchun master topshiriq

**Maqsad:** mavjud V37 mahsulotini buzmasdan, o'yinchiga har kirganda yangi kashfiyot, kuchli feedback va "yana bir marta o'ynayman" hissini beradigan yangi vizual tajribalar qo'shish.

**V38 chegarasi:** bu hujjat — yangi g'oyalar, UX, animatsiya va keyingi AI uchun aniq bajarish rejasi. Ushbu bosqichda real mukofot, balans, token, backend yoki DB qoidalarini o'zgartirishga ruxsat yo'q. UI'da serverga ulanmagan narsalar doim `PREVIEW` deb ko'rsatilsin.

---

## 1. Mahsulotning yangi hissiy yo'nalishi

GOLDEN EGG faqat tap o'yini emas: u kosmik tuxum sirini ochish, energiya yig'ish, kichik mahorat sinovlari, kashfiyotlar va jamoaviy tantanalardan iborat tirik olam bo'lsin.

Har bir asosiy interaction 3 qismdan iborat:
1. **Anticipation** — yengil yorug'lik, tovushsiz vizual signal yoki energiya yig'ilishi.
2. **Impact** — bosish/ochish/maqsad bajarilishida aniq va qisqa effekt.
3. **Reward feedback** — natija aniq ko'rinadi; faqat server tasdiqlagan mukofot raqam bilan ko'rsatiladi.

Notcoin/Hamster Kombat'dan ilhom sifatida tezkorlik va sodda loop olinishi mumkin, lekin vizual identitet, missiyalar, nomlar, artwork va mexanikalar GOLDEN EGG uchun original bo'lishi shart.

## 2. Yangi original WOW konseptlar

### A. EGG CORE — tirik energiya yadrosi
- Asosiy tuxum ortida sekin nafas olayotgandek puls qiladigan energiya halqasi.
- Tap ketma-ketligi oshganda halqa rang emas, shakl va qatlamlar bilan ham o'zgaradi.
- Combo uzilganda keskin yo'qolmasin: energiya asta so'nib, o'yinchiga qayta boshlash imkonini bersin.
- Har 10/25/50 kabi server tasdiqlagan milestone uchun alohida vizual bosqich.
- Faqat vizual preview bo'lsa, progress clientda saqlanadigan mukofot sifatida ko'rsatilmasin.

### B. COSMIC WEATHER — har kuni o'zgaradigan osmon
- Home ekranining orqa fonida yengil meteor izi, aurora, yulduz changi yoki quyosh tutilishi mavzusi.
- Bir ekranda 8–12 ta mayda zarrachadan oshmasin.
- Ob-havo/mavzu serverdan kelmasa, "bugungi real event" deb ko'rsatilmasin; oddiy dekorativ rotation bo'lishi mumkin.
- Har mavzu rang kontrasti va matn o'qilishini saqlasin.

### C. RELIC FORGE — topilmalarni ko'rgazmali birlashtirish
- Kolleksiyadagi relikviyalar uchun 3Dga o'xshash qatlamli karta: old yuz, orqa glow, rarity belgisi.
- Kelajakda relikviyalarni birlashtirish/upgrade qilish UI'si bo'lishi mumkin, lekin V38'da faqat preview.
- "Forge" tugmasi ishlamasa disabled va "Tez orada" deb ko'rsatiladi.
- Hech qachon mavjud itemni yo'qotadigan yoki sarflaydigan fake action bo'lmasin.

### D. RIFT RUN — 30 soniyalik mahorat yo'lagi
- Portal ichida qisqa vizual mini-challenge: ketma-ket yoritilgan belgilarni eslab bosish.
- V38'da faqat lokal demo va `PREVIEW`; natija GOLD/XP bermaydi.
- Keyingi backend bosqichida server challenge seed, urinish limiti, natija tekshiruvi va idempotent claim talab qilinadi.
- Har raunddan keyin "Mashq yakunlandi" natijasi, mukofot va'dasisiz.

### E. METEOR CATCH — reaksiya sinovi
- Ekranda meteor izlari paydo bo'ladi; o'yinchi belgilangan zonaga tegadi.
- Accessibility: katta hit-area, rangdan tashqari ikonka/shakl signali, sekin rejim.
- V38'da faqat dekorativ/mashq preview; server tasdig'isiz ball yoki mukofot yo'q.
- Tap spam yoki avtomatik bosish afzallik bermaydigan kelajak qoidalari hujjatlashtirilsin.

### F. CONSTELLATION STORY — yulduzlar bilan ochiladigan hikoya
- Har bir yulduz nuqtasi qisqa lore fragmentini ochadi.
- O'qish progressi ko'rsatilishi mumkin; bu mukofot emas.
- Yulduzlar orasidagi chiziq chizilish animatsiyasi 300–500ms.
- Matnni o'tkazib yuborish va qayta o'qish mumkin.

### G. GOLDEN REVEAL — tuxum ochilishining kinematikasi
- 4 bosqich: yoriq paydo bo'lishi → energiya ichkariga tortilishi → tuxum qobig'i yorug'likka aylanishi → natija kartasi.
- Umumiy davomiylik 1.4–2.0 soniya; Skip/Reduce Motion bo'lsin.
- Rarity va item nomi faqat server javobidan olinadi.
- Preview'da tasodifiy "Legendary!" ko'rsatib, real natija taassurotini bermang.

### H. STAR MAIL — koinotdan xabarlar
- O'yinchiga yangi hikoya, event yoki klan xabari kelganda kichik konvert/yulduz belgisi.
- Hozircha statik preview; real bildirishnoma faqat backend event bilan.
- Push notification ruxsati so'ralmaydi; avval ichki inbox UX.

### I. ORBITAL STREAK — streakni ko'rinarli qilish
- Kunlar oddiy raqam emas, orbitadagi yulduzlar sifatida ko'rsatiladi.
- Bugungi bajarilgan kun yorqin, kelajak kunlar xira, o'tkazib yuborilgan kunlar neytral.
- Streak uzilishi uyaltiruvchi yoki jazolovchi matn bilan berilmasin.
- Streak sanasi server va timezone siyosatiga bog'liq; client soatiga ishonmang.

### J. GRAND DISCOVERY — katta kashfiyot lahzasi
- Yangi realm/kolleksiya bo'limi ochilganda butun ekran emas, markaziy karta va fon sweep ishlatiladi.
- Bir seansda ko'pi bilan bitta katta reveal; qolganlari kichik toast.
- "Yangi" belgisi foydalanuvchi ko'rganidan keyin yo'qoladi; saqlash keyinchalik serverga ko'chirilishi mumkin.

## 3. Animatsiya katalogi — aniq timing

| Interaction | Tavsiya etilgan davomiylik | Harakat |
|---|---:|---|
| Tap press | 80–120ms | scale 0.97 → 1 |
| Button hover/press | 120–180ms | glow + translateY |
| Card entrance | 180–240ms | opacity + translateY |
| Tab transition | 160–220ms | fade/short slide |
| Combo pulse | 220–320ms | ring expansion |
| Meteor trail | 500–900ms | translate + opacity |
| Portal transition | 450–700ms | radial sweep |
| Reward reveal | 1.4–2.0s | staged reveal + Skip |
| Lore constellation | 300–500ms | line draw + star glow |
| Grand discovery | 1.2–1.8s | glow → reveal → settle |

### Motion qoidalari
- `transform` va `opacity` birinchi tanlov; layoutni qayta hisoblatadigan animatsiyani kamaytiring.
- Doimiy animatsiya faqat juda sekin va kichik dekorativ elementlarda.
- `prefers-reduced-motion: reduce` barcha katta harakatlarni o'chirsin.
- Motion setting: Full / Low / Off. Low — particle yo'q, qisqa fade; Off — faqat darhol holat almashishi.
- Background tabda animatsiyalar pauza bo'lsin.
- `setInterval`, `setTimeout`, event listener va observer cleanup qilinsin.
- 320/360/390px Android Telegram WebView; past quvvatli telefonlarda sinov.
- Ovoz va haptic default OFF, autoplay yo'q.

## 4. UX qulayliklari — o'yinchi adashmasin

- Home'da faqat bitta asosiy CTA: "Tuxumni bosish / Davom etish".
- "Keyingi missiya" kartasi bitta aniq tavsiya beradi; bir vaqtning o'zida 5 ta chaqiriq ko'rsatmaydi.
- Har preview kartasida `PREVIEW` yoki `TEZ ORADA` belgisi.
- Har bir ekran: loading, empty, offline, error va retry holatiga ega.
- Tap zonalari kamida 44×44 CSS px.
- Rang bilan birga ikonka/matn ham ishlating.
- Animatsiya tugashini kutmasdan foydalanuvchi navigationni davom ettira olsin.
- Haptic/sound/motion sozlamalari profil ichida oson topilsin.

## 5. UI komponentlari (keyingi AI uchun)

Reusable komponentlar taklif qilinadi:
- `EggCoreAura` — tuxum ortidagi energiya qatlamlari.
- `ComboBurst` — combo milestone feedback.
- `MeteorField` — cheklangan zarracha maydoni.
- `PortalCurtain` — sahifa almashish transition.
- `RewardReveal` — skip qilinadigan reveal.
- `ConstellationPath` — yulduz yo'li va progress.
- `MissionSpotlight` — tavsiya etilgan bitta missiya.
- `PreviewTag` — PREVIEW/COMING SOON status.
- `MotionPreferences` — Full/Low/Off sozlamalari.

Komponentlar API/DB bilan bog'lanmagan bo'lsa ham, props orqali ma'lumot olsin; ichida mukofot yoki progress hisoblamasin. Bir xil animatsiya logikasi turli sahifalarda nusxalanmasin.

## 6. V38 amalga oshirish tartibi

### Phase 1 — Visual polish (faqat frontend)
1. Existing tap arena uchun Egg Core Aura.
2. Button/card feedback va tab transition.
3. Motion preferences + reduced motion.
4. Loading/empty/offline/error state polish.
5. Golden Reveal — demo data bilan, aniq PREVIEW.

### Phase 2 — Yangi preview mini tajribalar
1. Rift Run demo.
2. Meteor Catch demo.
3. Constellation Story.
4. Cosmic Weather dekoratsiyasi.
5. Relic Forge preview.

### Phase 3 — Mahsulotga ulash (alohida tasdiqdan so'ng)
- Mission/streak/challenge/relic progress server authoritative.
- Server challenge seed va tekshiriladigan natija.
- Idempotency key, rate limit, replay protection, audit log.
- Mijozdan yuborilgan GOLD/XP qiymatiga hech qachon ishonilmasin.

### Phase 4 — QA
- `cd frontend && npm install --no-audit --no-fund && npm run build`
- Mavjud testlarni ishga tushirish.
- 320/360/390px responsive.
- Android Telegram WebView.
- Motion Off va reduced-motion.
- Offline/retry, keyboard, touch, contrast.
- Bundle/performance va memory leak tekshiruvi.

## 7. Qat'iy taqiqlar
- V38 topshirig'i doirasida backend, Worker, DB, schema yoki migrationni o'zgartirmang.
- GOLD, XP, token, wallet, deposit/withdraw yoki real qiymatga oid qoidalarni o'zgartirmang.
- Clientda random reward tanlamang.
- Fake live users, fake countdown, fake online status qo'shmang.
- Preview'ni LIVE deb ko'rsatmang.
- Mavjud V35–V37 funksiyalarini o'chirmang, nomini o'zgartirmang yoki dublikat qilmang.
- Ekranni ortiqcha tugma va kartalar bilan to'ldirmang.

## 8. Yakuniy hisobot formati
Keyingi AI har bir feature uchun `LIVE / PREVIEW / COMING SOON` statusini yozsin. Build/test natijasini haqiqiy log asosida bildirsin. O'zgartirilgan fayllar, ma'lum muammolar va keyingi qadamlarni ko'rsatsin.

**Asosiy prinsip:** WOW — ko'p effekt degani emas. WOW — har bir bosish yoqimli sezilishi, yangi narsani topish oson bo'lishi, natija tushunarli bo'lishi va foydalanuvchi o'zini kosmik sarguzasht ichida his qilishi.
