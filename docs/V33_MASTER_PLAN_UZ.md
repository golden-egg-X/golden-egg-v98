# GOLDEN EGG V33 — MASTER FEATURE PLAN (UZ)

## 1. Mahsulot yo‘nalishi
Golden Egg — tuxum uyg‘onishi, galaktik kashfiyot, qisqa TAP sessiyalari, missiyalar va kolleksiya atrofida qurilgan Telegram Mini App. Notcoin/Hamster Kombat faqat janr darajasidagi ilhom; ularning brendi, UI, matni yoki grafikasini ko‘chirmang. O‘ziga xos tuxum + kosmos identitetini saqlang.

## 2. Holatlarni adashtirmaslik
| Holat | Ma’nosi |
|---|---|
| IMPLEMENTED-EXISTING | ZIP ichidagi oldingi kodda mavjud; audit bilan tasdiqlansin |
| VISUAL-ONLY | CSS/animatsiya bor, o‘yin qoidasi yoki server mukofoti yo‘q |
| SPEC-ONLY | G‘oya va UX talabi yozilgan, hali implementatsiya qilinmagan |
| BACKEND-REQUIRED | Ishlashi uchun API/DB/server validatsiyasi zarur |
| VERIFIED | Build/test natijasi real ishga tushirilib qayd etilgan |

Hech bir SPEC-ONLY funksiyani tayyor deb e’lon qilmang. Demo ma’lumotni haqiqiy foydalanuvchi progressi yoki inventari deb ko‘rsatmang.

## 3. V33 vizual qatlam
- Galaktik fon, yengil yulduz siljishi, brend yaltirashi.
- Asosiy tugmada yorug‘lik sirpanishi va bosish feedbacki.
- Kartochka, missiya qatori va navigatsiya uchun glow/press holatlari.
- Tuxum hover, tap zarbasi, particle va milestone feedbacklari (oldingi V27–V30 qatlamlari).
- Portal orbitasi, rune, energy ring, tuxum aura (V30).
- V32 umumiy UI polish va V33 oltita feature uchun reusable CSS classlar.
- Reduced-motion va kichik ekranlar uchun fallback.

V33 CSS classlari (`.star-trail`, `.echo-signal`, `.combo-constellation`, `.realm-card`, `.clan-starfall-sky`, `.egg-memory-grid`) tegishli UI markup yaratilmaguncha passiv turadi. Ular o‘z-o‘zidan funksiya yaratmaydi.

## 4. Oltita yangi tajriba — yagona mahsulot spetsifikatsiyasi

### 4.1 STAR TRAIL — 3 qadamli kunlik yo‘l
**Maqsad:** foydalanuvchiga kunlik yo‘nalishni sodda ko‘rsatish.
- Qadamlar: (1) portal/kundalik sahifani ko‘rish; (2) server tasdiqlagan TAP sessiyasini yakunlash; (3) kolleksiya yoki hikoya yangilanishini ko‘rish.
- UI: 3 ta step-card, aniq `Kutilmoqda / Jarayonda / Bajarildi` matni, progress chizig‘i.
- Kunlik yo‘l 3 qadamdan oshmasin; majburiy qayta-qayta kirishga undovchi bosim bo‘lmasin.
- Backend: kunlik reset server vaqtiga asoslanadi; takroriy claim idempotent; progress serverdan olinadi.
- Mukofot bo‘lsa, faqat server ledger orqali beriladi.

### 4.2 ECHO HUNT — yashirin signal
**Maqsad:** olam ichida kichik kashfiyot va lore.
- Kun davomida bir marta topiladigan vizual yulduz/signal; bosilganda qisqa original hikoya bo‘lagi ochiladi.
- UI: nozik pulse, topilganidan keyin `Topildi` holati va lore paneli.
- Tashqi link, shaxsiy ma’lumot yoki majburiy ulashish talab qilinmasin.
- Backend: kunlik signal ID va topilgan holat serverda tekshiriladi; albumga faqat server tasdiqlagach qo‘shiladi.

### 4.3 COMBO CONSTELLATION — combo yulduz turkumi
**Maqsad:** TAP ritmini ko‘rinarli, yoqimli feedbackga aylantirish.
- Combo ko‘tarilganda yulduz nuqtalari chiziqlar bilan ulanib, turkum shakllantiradi.
- Combo tugaganda turkum sekin so‘nadi; ayblovchi/jazolovchi matn bo‘lmasin.
- Bu kosmetik feedback; GOLD/XP yoki real ustunlik va’da qilmaydi.
- UI animatsiya holati qisqa umrli va memory leak qilmaydigan bo‘lsin.

### 4.4 REALM RIFT — 5 sehrli olam
**Olamlar:** Bronze Grove, Silver Tides, Golden Citadel, Crystal Expanse, Cosmic Rift.
- Har olam o‘z rang palitrasi, fon, rune va tuxum kosmetikasiga ega.
- UI: bir xil o‘lchamdagi realm kartalari, preview, lock/unlock matni.
- Ochilganlik va tanlash huquqi faqat server profilidan keladi. Locked olamni ochilgandek ko‘rsatmang.
- Dastlab kosmetik preview; keyinchalik unlock sharti alohida tasdiqlanadi.

### 4.5 CLAN STARFALL — jamoaviy yulduz yomg‘iri
**Maqsad:** klan hissasini birgalikdagi osmon xaritasida ko‘rsatish.
- Klan umumiy maqsadga hissa qo‘shganda xaritada yulduzlar paydo bo‘ladi.
- UI: umumiy progress, hissa tarixi, yakunlangan event holati.
- Hissa, natija va mukofot serverda hisoblanadi; client hisoblagichiga ishonmang.
- Zarur bo‘lsa alohida API, DB migration, rate-limit, audit log va abuse test qo‘shilsin.

### 4.6 EGG MEMORY — tuxum xotiralari
**Maqsad:** kosmetik topilmalar va lore uchun shaxsiy galereya.
- Kolleksiya: tuxum skinlari, realm tarixi, lore parchalar, topilgan sana va manba.
- Har bir item rarity ko‘rsatishi mumkin, ammo rarity real server item metadata bilan mos bo‘lsin.
- UI: responsive gallery, locked/owned matnli holat, item detail paneli.
- Inventar serverdan olinadi; demo itemlar aniq `Preview` deb belgilanadi.

## 5. Umumiy UX va animatsiya qoidalari
- TAP asosiy amal bo‘lib qoladi; effektlar bosishni to‘smasin (`pointer-events:none`).
- Tap feedback taxminan 80–140 ms; oddiy transition 150–250 ms; katta reveal 2–4 soniya va Skip bilan.
- Particle soni cheklangan; doimiy og‘ir canvas/WebGL shart emas.
- Tab yashirilganda uzoq animatsiyalar pauza qilinsin; listener/timer cleanup qilinsin.
- `prefers-reduced-motion` hurmat qilinsin; harakat o‘rniga statik holat.
- 320px dan boshlab, Android Telegram WebView va past quvvatli qurilmada tekshirilsin.
- Sound/haptics default OFF, faqat foydalanuvchi yoqsa.
- Rang yagona status belgisi bo‘lmasin: ikonka va matn ham bo‘lsin.
- Animatsiya scroll, tap yoki accessibility fokusiga xalaqit bermasin.

## 6. Backend va xavfsizlik talablari
- GOLD, XP, inventar, streak, referral, leaderboard va claim server-authoritative.
- Frontend TAP/combo/localStorage/client clock mukofot huquqini isbotlamaydi.
- Telegram `initData` tekshiruvi saqlansin.
- Ledger atomar; claim idempotent; API input validatsiya va rate-limit bilan himoyalansin.
- Pullik tasodifiy mukofot, qimor, real pul daromadi yoki cash-out va’dasi qo‘shilmasin.
- Yangi DB migration mavjud migrationlarni qayta yozmasin; rollback/upgrade yo‘li yozilsin.

## 7. Yakuniy qabul mezonlari
1. Mavjud feature regressiyasi yo‘q; oldingi flowlar ishlaydi.
2. 320px, 360px, 390px va katta ekranlarda layout buzilmaydi.
3. Reduced-motion yoqilganda bezak animatsiyalari to‘xtaydi.
4. Backend bo‘lmagan feature UI da `Rejalashtirilgan` yoki `Preview` deb ko‘rsatiladi.
5. Server tasdiqlamagan progress/mukofot ko‘rsatilmaydi.
6. Frontend build, backend test va worker testlar real ishga tushiriladi; natija log bilan qayd etiladi.
7. `CHANGELOG_UZ.md`, `docs/FEATURE_STATUS.md` va `NEXT_AI_HANDOFF.md` yangilanadi.
