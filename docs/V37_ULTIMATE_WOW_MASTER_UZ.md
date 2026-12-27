# GOLDEN EGG V37 — ULTIMATE WOW WORLD EXPANSION
## Keyingi AI uchun yagona, tartibli mahsulot va vizual topshiriq

**Holat:** konsept + vizual toolkit + implementatsiya yo‘riqnomasi.  
**Asos:** V35 loyiha + V36 WOW Expansion.  
**Maqsad:** Notcoin/Hamster Kombat janridagi sodda kundalik loopni o‘ziga xos GOLDEN EGG galaktik olami, kolleksiya, jumboq, jamoaviy boss va kashfiyot bilan boyitish.

---

# 0. ENG MUHIM QOIDA — AI QANDAY ISHLASHI KERAK

Bu hujjatdagi hamma narsani birdaniga aralashtirib, bitta ekranga tiqishtirma.

1. Avval V35 loyihaning real holatini tekshir.
2. V36 hujjatini o‘qi: `V36_WOW_EXPANSION_NEXT_AI_UZ.md`.
3. Keyin ushbu V37 hujjatni o‘qi.
4. `FEATURE_STATUS.md` bilan solishtir va mavjud funksiyani takrorlama.
5. Har bir bo‘limni alohida modul/sahifa/komponent sifatida rejalashtir.
6. Birinchi navbatda UI-only prototiplarni va animatsiyalarni qo‘sh; backend talab qiladiganlarini `Preview`/`Coming soon` deb belgilab tur.
7. Hech qachon demo ma’lumotni haqiqiy mukofot, real vaqt yoki real o‘yinchi statistikasi sifatida ko‘rsatma.
8. Har bir bosqichdan so‘ng build/test, mobil tekshiruv va hujjat yangilash qil.
9. Mavjud V35/V36 kodini buzma; katta o‘zgarishdan oldin nusxa/aniq diff saqla.
10. Bu bosqichda tokenomics, pul yechish, depozit, XKM taqsimoti yoki real balans qoidalarini o‘zgartirma.

## 0.1 Navigatsiya — chalkashmasin

Tavsiya etilgan asosiy pastki navigatsiya (mavjud dizayn bilan moslashtirilsin):

- **HOME** — asosiy tuxum, tap, kundalik progress va keyingi missiya.
- **MISSIONS** — barcha kundalik/haftalik/story missiyalar.
- **UNIVERSE** — galaktika xaritasi, sayyoralar, Secret Dimensions.
- **COLLECTION** — tuxumlar, badge, artefaktlar, rarity.
- **CLAN** — jamoa, clan progress, boss event.
- **PROFILE** — hangar, sozlamalar, til, sound/motion, yordam.

Agar V35 da boshqa tab nomlari mavjud bo‘lsa, ularni o‘chirib yuborma; funksiyalarni eng mos mavjud bo‘limga joylashtir. Asosiy navigatsiyada 5–6 tadan ortiq tab bo‘lmasin. Ichki kichik funksiyalar tegishli sahifada sub-tab yoki kartalar bo‘lsin.

## 0.2 Har bir funksiya uchun majburiy status

- `LIVE` — backend va test bilan haqiqatan ishlaydi.
- `PREVIEW` — faqat dizayn/demo, haqiqiy mukofot yo‘q.
- `LOCKED` — shart bajarilmaguncha yopiq.
- `COMING SOON` — hali ishlab chiqilmagan.
- `ERROR / RETRY` — xizmat ishlamasa foydalanuvchiga tushunarli qayta urinish.

Statusni rang bilan birga matn/ikonka orqali ham ko‘rsat.

---

# 1. ASOSIY GAME LOOP — KUNLIK QAYTISH SABABI

Home ekranda faqat eng muhim narsalar:

1. Katta, jonli **Golden Egg** markaziy obyekt.
2. Tap/interaction tugmasi va serverdan kelgan progress.
3. Bugungi progress ko‘rsatkichi.
4. **Next Mission** — keyingi eng foydali missiyaga bitta bosishda o‘tish.
5. Streak / kundalik kirish.
6. Klan yoki global eventdan bitta kichik banner.
7. Oxirgi olingan kolleksiya elementi.

Home ekranni ko‘p karta bilan to‘ldirma. Ikkinchi darajali ma’lumotlar o‘z sahifasida bo‘lsin.

## 1.1 Tap tajribasi
- Har tapda tezkor scale/ripple + mayda oltin zarracha.
- Server javobi kelmaguncha mukofotni balansga qo‘shma.
- Offline holatda tapni cheksiz navbatga yig‘ma; aniq retry/xatolik ko‘rsat.
- Tez-tez bosish animatsiyasi FPSni tushirmasin.

## 1.2 Daily streak
- Streak yulduz turkumi ko‘rinishida.
- Kalendar kunini server belgilaydi.
- Qaytib kelgan foydalanuvchini uyaltiradigan matn bo‘lmasin.
- Streak bonuslari faqat server qoidasi tasdiqlangandan keyin ko‘rsatiladi.

---

# 2. MISSIONS — MISSIYA TIZIMI

Missiyalar uchta aniq guruhga ajratilsin:

### A. Daily Missions
- Golden Touch: bugungi belgilangan tap maqsadiga yetish.
- Star Collector: kun davomida belgilangan yulduz/aktivlik bosqichini yakunlash.
- Universe Visitor: ochiq sayyorani ko‘rish.
- Clan Helper: jamoaviy vazifaga hissa qo‘shish.
- Lore Seeker: yangi hikoya sahifasini o‘qish.

### B. Weekly Missions
- Seven-Day Explorer: hafta davomida belgilangan kunlarda qaytish.
- Portal Traveler: bir nechta ochiq hududni kashf etish.
- Team Spirit: klan maqsadida ishtirok etish.
- Collection Journey: kolleksiyaning aniq qismiga yetish.

### C. Story / Special Missions
- The First Crack: birinchi tuxum hikoyasini boshlash.
- Lost Star: yo‘qolgan yulduz izlarini topish.
- The Silent Portal: portal jumboqlarini yechish.
- Void Signal: boss event haqida lore topish.

**Missiya kartasi tarkibi:** nom, 1 jumla izoh, progress (x/y), taxminiy vaqt faqat asosli bo‘lsa, status, claim tugmasi. Mukofot sharti va qiymati serverdan kelishi kerak. Hali ulanmagan topshiriqlar Preview deb belgilansin.

---

# 3. MYSTERY EGG — SIRLI TUXUM

**Joylashuv:** Home sahifada kichik banner yoki Collection ichida alohida karta. Asosiy Golden Egg bilan raqobat qiladigan ikkinchi katta tugma bo‘lmasin.

Tajriba:
1. Sirli tuxum silkinadi va atrofida oltin chang paydo bo‘ladi.
2. 3 ta yoriq chizig‘i navbat bilan yonadi.
3. Qisqa cinematic reveal.
4. Natija: yangi lore, kosmetik badge yoki kolleksiya elementi.
5. “Collectionga qo‘shish” va “Keyinroq” amallari.

Qoidalar:
- Tasodifiy natija faqat serverda tanlanadi va log qilinadi.
- Pullik lootbox/qimor mexanikasiga aylantirma.
- Agar haqiqiy item tizimi tayyor bo‘lmasa, Mystery Egg Preview bo‘lsin.
- Takroriy itemlar uchun aniq duplicate qoidasi bo‘lmaguncha bonus uydirma.

---

# 4. TREASURE HUNT — XAZINA IZLASH

**Joylashuv:** MISSIONS sahifasidagi `Adventure` bo‘limi yoki UNIVERSE ichidagi alohida xarita. Alohida asosiy tab yaratma.

- Kichik xarita, yo‘l belgilari, yashirin belgilar.
- Har bosqichda bitta jumboq yoki kuzatuv vazifasi.
- Uchta eshik tanlovi — har birining oldindan ma’lum bo‘lmagan hikoya yo‘li.
- Topilgan xazina Collectionda qayd etiladi.
- Progress va tanlovlar serverda saqlanadi.
- Bir bosqichni qayta yuborish mukofotni takror bermasligi uchun idempotency ishlat.

Jumboq namunalari:
- Yulduzlar ketma-ketligini to‘g‘ri tanlash.
- Galaktika xaritasida yo‘qolgan belgini topish.
- Lore matnidan kalit so‘zni aniqlash.
- Rang emas, shakl/ikonka bo‘yicha moslashtirish (rang ko‘rish imkoniyati uchun).

---

# 5. BOSS BATTLE — VOID EATER

**Joylashuv:** CLAN sahifasida event paneli. Home'da faqat ixcham progress banner.

- Ulkan kosmik bossning 2D/3Dga o‘xshash yengil vizual portreti.
- Global shield/progress bar.
- Shaxsiy hissa va jamoaviy hissa alohida ko‘rsatiladi.
- Event davri va serverdan olingan yangilangan vaqt aniq yoziladi.
- Bosqichlar: Shield → Exposed Core → Victory/Reset.
- Bossga hissa qo‘shish API orqali serverda tekshiriladi.
- Cheklovlar, rate limit, takroriy request himoyasi va audit log bo‘lsin.
- Global progress jonli bo‘lmasa, “Oxirgi yangilanish” vaqtini ko‘rsat; soxta real-time yozma.
- Mukofotlar faqat event qoidasi serverda tasdiqlangach beriladi.

Vizual: boss ko‘zlari/markaziy yadrosi pulsatsiya, shield yorilishi, meteor zarbasi, g‘alaba paytida jamoaviy oltin to‘lqin. Reduced-motion varianti shart.

---

# 6. GOLDEN UNIVERSE — KOSMIK OLAM

**Joylashuv:** UNIVERSE asosiy sahifasi.

- Galaktika xaritasi — tugunlar sayyora/realm.
- Har hududda nom, qisqa lore, unlock status.
- Ochiq hududlar yorqin; qulflangan hududlar xira va sabab matni bilan.
- Har sayyorada 1–3 ta missiya yoki lore entry.
- Sayyora tanlanganda portal transition.
- Yangi hududlar progress bilan ochiladi, lekin talablar serverdan keladi.

Boshlang‘ich realm konseptlari:
1. **Aurelia** — Golden Egg vatani.
2. **Frostveil** — muzli yulduzlar va jim jumboqlar.
3. **Emberfall** — olovli asteroid maydoni.
4. **Lunaris** — oy ibodatxonasi va qadimiy belgilar.
5. **The Void** — Void Eater siri.

Bular lore/dizayn konseptlari; xarita, unlock va missiyalar backend tayyor bo‘lmaguncha Preview.

---

# 7. SECRET DIMENSIONS — YASHIRIN O‘LAMLAR

**Joylashuv:** UNIVERSE ichidagi maxsus portal kartalari. Alohida asosiy tab emas.

- Portal yopiq bo‘lsa, ochilish sharti ko‘rsatiladi.
- Har dimension o‘z rang palitrasi, ovozsiz fon animatsiyasi va bitta o‘ziga xos jumboqqa ega.
- Kirishdan oldin foydalanuvchiga nima kutayotgani qisqacha aytiladi.
- Yashirin yo‘lni topish foydalanuvchining kuzatuvchanligini rag‘batlantiradi, pul sarflashni emas.
- Progress serverdan olinadi.

---

# 8. PERSONAL HANGAR — SHAXSIY KOSMIK XONA

**Joylashuv:** PROFILE ichidagi `My Hangar` bo‘limi.

- Foydalanuvchining kosmik kemasi/markaziy platformasi.
- Ochiq badge, tuxum, artefakt va sayyoralar ko‘rinishi.
- Itemni joylashtirish yoki ko‘rinishini almashtirish — kosmetik.
- Owned va Preview elementlari aniq farqlansin.
- Inventar serverdan keladi; client o‘zi itemni Owned deb belgilay olmaydi.
- Past quvvatli telefonlarda statik preview.

---

# 9. COLLECTION — KOLLEKSIYA VA RARITY

Rarity darajalari:
- Common
- Rare
- Epic
- Legendary
- Mythic

Har bir elementda: nom, qisqa lore, rarity, olingan sana (serverdan), holat. Rarity rangdan tashqari matn/ikonka bilan ko‘rsatiladi.

Reveal:
- 1.5–2.5 soniya, Skip tugmasi.
- Yorug‘lik, zarracha, ramka va ovozsiz feedback.
- Mythic doimiy chaqnab turmasin.
- Rarity server javobidan keladi; client tasodifiy aniqlamaydi.

---

# 10. CLAN — JAMOA

- Clan overview, a’zolar, umumiy progress, haftalik vazifa.
- Clan Meteor — maqsad bajarilganda umumiy animatsiya.
- Hissa qo‘shish va a’zolik serverda tekshiriladi.
- Leaderboardda maxfiylik va abuse himoyasi.
- Klan eventlari adolatli bo‘lishi, bir foydalanuvchi bir necha marta soxta hissa qo‘sha olmasligi kerak.

---

# 11. ECHO LORE — HIKOYA VA KOINOT TARIXI

- Har realm uchun 5–7 jumla.
- Qisqa cinematic sahifa, matn o‘qilishi qulay.
- Ovoz default OFF; matn va subtitr asosiy.
- “Davom etish” / “Keyinroq” tugmalari.
- O‘qish progressi saqlanishi mumkin; mukofot faqat alohida server qoidasi bo‘lsa.

---

# 12. ANIMATSIYA VA EFFEKT KUTUBXONASI

V36 hujjatidagi Egg Rebirth, Golden Pulse, Starfall, Rarity Reveal, Galaxy Map, Streak Constellation, Portal Transition, Clan Meteor, Echo Lore, Void Eater, Treasure Trail va Personal Hangar g‘oyalarini saqla.

V37 qo‘shimcha effektlari:
- **Mystery Crack:** sirli tuxum yoriqlari.
- **Treasure Spark:** xazina topilganda qisqa oltin portlash.
- **Boss Impact:** zarba paytida ekran chetida yumshoq shockwave (screen shake default juda past yoki OFF).
- **Dimension Warp:** portal ichiga kirishda rang/yorug‘lik sweep.
- **Hangar Reveal:** kosmik xona kartalarining ketma-ket ochilishi.
- **Map Discovery:** yangi tugun topilganda chiziq chizilib, yulduz yonishi.

Standartlar:
- Tap 80–140ms; card/tab 150–220ms; reward reveal 1.5–2.5s, Skip bilan.
- Transform/opacity afzal; og‘ir blur, katta particle va doimiy animatsiyadan qoch.
- Bir ekranda 10–14 tadan ortiq zarracha ishlatma.
- `prefers-reduced-motion` va Motion Low sozlamasi.
- Animatsiya o‘yin natijasini yoki mukofotini belgilamaydi.
- Timer/listener cleanup, tab backgroundda pause.
- 320/360/390px Android Telegram WebViewda sinov.

---

# 13. AUDIO, HAPTIC VA SOZLAMALAR

- Sound default OFF.
- Haptic default OFF.
- Motion: Full / Low / Off.
- Har birini alohida sozlash.
- Telegram WebView qo‘llamasa graceful fallback.
- Audio autoplay qilma; faqat foydalanuvchi interactionidan keyin.
- Ovoz fayllari bo‘lmasa, buzilgan import yoki bo‘sh tugma qoldirma.

---

# 14. TEXNIK XAVFSIZLIK VA ADOLAT

- Telegram `initData` serverda tekshiriladi.
- Mukofot, inventory, streak, mission progress, boss damage, clan contribution server-authoritative.
- Claim endpoint idempotent bo‘lsin.
- Rate limit, replay protection, audit log.
- Client clockga ishonma.
- Random reward clientda tanlanmasin.
- Fake online count, fake live progress, fake countdown bo‘lmasin.
- XKM/token/pul yechish/depozit qoidalarini bu WOW bosqichida o‘zgartirma.
- Demo kontent `PREVIEW` deb belgilansin.

---

# 15. AMALGA OSHIRISH BOSQICHLARI — TARTIB BILAN

## Phase 1 — UI polish (backendga tegmasdan)
1. Golden Pulse + tap feedback.
2. Portal Transition.
3. Mission cards + Next Mission.
4. Streak Constellation visual.
5. Starfall / Reward Reveal komponentlari.
6. Motion settings va reduced-motion.
7. Loading, empty, offline, retry holatlari.

## Phase 2 — Kolleksiya va kashfiyot UI
1. Collection + rarity cards.
2. Mystery Egg Preview.
3. Galaxy Map Preview.
4. Echo Lore.
5. Personal Hangar Preview.

## Phase 3 — Missiya va sarguzasht
1. Daily/Weekly/Story mission UI.
2. Treasure Hunt puzzles.
3. Secret Dimensions.
4. Progress API va server persistence.

## Phase 4 — Jamoaviy tizim
1. Clan event UI.
2. Void Eater boss panel.
3. Clan Meteor celebration.
4. Server validation, idempotency, abuse protection.

## Phase 5 — Yakuniy sifat nazorati
1. Build + frontend/backend/worker test.
2. 320/360/390px responsive.
3. Android Telegram WebView.
4. Reduced-motion, low-end performance.
5. Offline/retry, empty/error states.
6. Accessibility va keyboard/touch.
7. Hamma hujjat va handoff yangilansin.

Har phase alohida commit va aniq changelog bilan bajarilsin. Bir phase testdan o‘tmasa, keyingisiga o‘tma.

---

# 16. KEYINGI AI YAKUNIY HISOBOTI

AI yakunda quyidagilarni alohida yozishi shart:
- Real ishlaydigan funksiyalar (`LIVE`).
- Faqat dizayn/preview (`PREVIEW`).
- Hali qilinmagan (`COMING SOON`).
- Backend yoki DB talab qiladigan ishlar.
- Build va testlarning haqiqiy natijalari.
- Ma’lum xatolar va keyingi vazifalar.

Hech qachon bajarilmagan ishni bajarildi deb yozma.

## Yakuniy mahsulot g‘oyasi

GOLDEN EGG — oltin tuxumdan boshlanadigan, galaktikani kashf etish, missiyalarni bajarish, kolleksiya yig‘ish, jumboqlar yechish va klan bilan bossga qarshi birlashish tajribasi. Asosiy kuch — chiroyli animatsiya emas, tushunarli navigatsiya, adolatli progress, tezkor feedback va har kuni kashf qilinadigan yangi sabab.
