# GOLDEN EGG V31 — ALL FEATURES, ONE CLEAR EXPERIENCE

**Hujjat maqsadi:** keyingi AI/dasturchi barcha yangi g‘oyalarni bir-biriga aralashtirmasdan, bosqichma-bosqich amalga oshirishi uchun yagona manba. Bu hujjat mahsulot dizayni va texnik topshiriqdir; undagi backend talablar bajarildi degani emas.

## 1. Mahsulot qoidasi: ko‘p kontent, sodda interfeys

O‘yin ichida ko‘p tizim bo‘lishi mumkin, lekin foydalanuvchiga bir vaqtda hammasi ko‘rsatilmaydi.

**Asosiy navigatsiya (6 ta banddan oshmasin):**
1. **Bosh sahifa** — bugungi tuxum, TAP, uyg‘onish holati, qisqa balans va kunlik maqsad.
2. **Missiyalar** — kunlik/haftalik vazifalar, sarguzasht xaritasi va mavsumiy yo‘l.
3. **Kolleksiya** — tuxumlar, skinlar, avatar ramkalari, emote va topilmalar albomi.
4. **Do‘stlar** — taklif havolasi, referral bosqichlari va klan.
5. **Reyting** — haftalik, oylik, global, referral va klan reytingi.
6. **Profil** — level, rank, sozlamalar, hamjamiyat/DAO va yordam.

Murakkab bo‘limlar alohida pastki navigatsiya yaratmaydi: ular tegishli sahifa ichidagi tab yoki accordion bo‘ladi. Bosh sahifada maksimal 3 ta asosiy karta va bitta aniq CTA ko‘rsatiladi. Qolganlari tegishli bo‘limga joylanadi.

## 2. Foydalanuvchi yo‘li

**Yangi foydalanuvchi:** tanishuv → birinchi tuxum → qisqa TAP ko‘rsatmasi → birinchi missiya → kolleksiyadagi birinchi topilma → do‘st taklif qilish (ixtiyoriy).

**Har kungi qaytish:** bugungi tuxum → 10 daqiqalik sessiya → sessiya yakuni → kunlik missiya → kolleksiyadagi progress → ertangi tuxum haqida eslatma.

**Uzoq muddat:** realm (olam) ochish → constellation (yulduz xaritasi) bo‘ylab missiyalar → mavsumiy yo‘l → klan tadbiri → noyob kosmetik topilmalar.

Har bir ekran foydalanuvchiga uch narsani tushuntirsin: **Men qayerdaman? Keyingi qadam nima? Bu nimaga kerak?**

## 3. Yangi katta funksiyalar

### 3.1 Cinematic Egg Opening — tuxumning kinematik ochilishi
- Tuxum ochilishidan oldin qisqa, o‘tkazib yuborish mumkin bo‘lgan intro.
- Qobiq yoriqlari, ichki nur, zarracha portlashi va topilmaning ko‘rinishi.
- Natija ekrani: topilma nomi, rarity, manbasi, albomdagi joyi va keyingi qadam.
- Birinchi marta to‘liq animatsiya; takroriy ochilishlarda “Tez ko‘rsatish” rejimi.
- Animatsiya 2–4 soniya, `Skip` doim ko‘rinadigan va tap boshqaruvini to‘smasin.
- Mukofot natijasi serverdan keladi; frontend animatsiya faqat server javobini namoyish etadi.

### 3.2 Living Universe — tirik olamlar
- Olamlar: **Bronze Grove → Silver Tides → Golden Citadel → Crystal Expanse → Cosmic Rift**.
- Har olam o‘z rang palitrasi, fon, zarracha, tuxum skinlari va musiqiy kayfiyatiga ega bo‘ladi.
- Olam xaritasi oddiy vertikal progress yo‘li: hozirgi olam, keyingi qulf va ochish sharti.
- Foydalanuvchi hali ochmagan olamni “preview” sifatida ko‘radi, lekin u yerda mavjud bo‘lmagan missiyalarni bajara olmaydi.
- Olamlar faqat kosmetik farq emas: ularga bog‘langan missiyalar va kolleksiya sahifalari bo‘ladi. O‘yin balansiga ta’sir qiluvchi bonuslar keyinchalik alohida tekshirilsin.

### 3.3 Legendary Drops — afsonaviy topilmalar
- Rarity: Common, Rare, Epic, Legendary, Mythic.
- Topilmalar faqat kosmetik: tuxum skinlari, aura, profil ramkasi, fon, emote, nom belgisi.
- Har bir quti/ochilishdan oldin ehtimollar aniq ko‘rsatiladi; noma’lum yoki yashirilgan ehtimol bo‘lmasin.
- Dublikat qoidasi oldindan yoziladi: kolleksiya ballari yoki boshqa aniq kosmetik konversiya. Dublikatni avtomatik GOLD/XP ga aylantirmang.
- Topilma tarixi va manbasi albomda ko‘rinadi.
- Pullik tasodifiy mukofotlar, qimor mexanikasi yoki real qiymat va’dasi kiritilmasin. Faqat o‘yin ichidagi bepul, shaffof kosmetik progress ko‘zda tutilsin.

### 3.4 Mission Galaxy — missiyalar galaktikasi
- Missiya xaritasi yulduz tugunlari bilan ko‘rsatiladi: **Daily → Weekly → Realm Story → Seasonal**.
- Har bir tugunda sarlavha, qisqa izoh, progress, muddat va holat bo‘ladi.
- Holatlar bir xil nomlanadi: `Yangi`, `Davom etmoqda`, `Bajarildi`, `Mukofot olindi`, `Muddati tugadi`.
- Bir ekranda 3 ta tavsiya etilgan missiya; qolganlari filtr/bo‘lim ichida.
- Bir vaqtning o‘zida 3–5 tadan ko‘p majburiy vazifa ko‘rsatilmasin.
- Missiya shartlari serverda tekshiriladi. UI progressni faqat server javobiga qarab yangilaydi.

### 3.5 Clan Wars — klanlararo jamoaviy tadbirlar
- Klanlar haftalik umumiy maqsad uchun birgalikda ball/progress to‘playdi.
- Har bir a’zoning hissasi va jamoa progressi ko‘rsatiladi; ishtirok etmaslik uchun jazolovchi UX bo‘lmasin.
- Tadbir jadvali: boshlanish/tugash vaqti, qoidalar, maqsad, joriy o‘rin va yakuniy kosmetik mukofotlar.
- Jamoaviy boss/tuxum bilan bog‘lanishi mumkin, lekin individual limitlar va anti-abuse nazorati bo‘lsin.
- Mavjud clan API ni buzmaslik: yangi endpoint va DB migrationlar alohida versiyalansin.
- Klan egasi/a’zosi ruxsatlari backendda tekshiriladi; frontenddagi yashirin tugma xavfsizlik nazorati hisoblanmaydi.

### 3.6 Secret Discoveries — yashirin kashfiyotlar
- Olamlar ichida yashirin belgilar, lore bo‘laklari va kosmetik topilmalar.
- Sirlar foydalanuvchini zararli havolaga, tashqi ilovaga yoki shaxsiy ma’lumot ulashishga undamasin.
- Topilgan sirlar Discovery Album’da sana, olam va topilma tavsifi bilan saqlanadi.
- Hintlar bosqichma-bosqich ochiladi; foydalanuvchi tiqilib qolmasligi uchun “Yordam” tugmasi bo‘ladi.
- Yashirin shartlar backendda tekshiriladi; localStorage orqali topilma berilmaydi.

## 4. Qo‘shimcha tizimlar

### Daily Expedition
Kunlik 3 qadamli kichik sarguzasht: tuxumga tashrif, bir missiya, albomdagi progress. 3 qadamdan ortiq majburiy zanjir bo‘lmasin. Har qadamning holati va server tasdig‘i ko‘rinsin.

### World Egg Boss
Haftalik umumiy boss-tuxum. Foydalanuvchi belgilangan limit doirasida hissa qo‘shadi. Umumiy HP/progress serverda hisoblanadi. Bosqichlar faqat vizual hikoya va kosmetik kolleksiya bilan bog‘lanadi. Rate-limit, sessiya tekshiruvi va takroriy so‘rovdan himoya shart.

### Discovery Album
Barcha skin, aura, ramka, fon, emote, lore va realm topilmalari bitta albomda. Filtrlar: olam, rarity, topilgan/topilmagan. “Qayerdan topiladi?” izohi har bir itemda bo‘ladi.

### Streak Calendar
7 kunlik kalendar, server sanasi asosida. Uzilish bo‘lsa, ayblovchi matn emas, oddiy qaytish xabari. Streak mukofotlari vaqti, sharti va miqdori oldindan ko‘rsatiladi; localStorage mukofot manbai bo‘lmaydi.

### Seasonal Pass (kosmetik progress yo‘li)
2–4 haftalik mavsum, aniq sana va progress yo‘li. Bepul kosmetik yo‘l; pullik tasodifiy mukofot yoki real daromad va’dasi yo‘q. Mavsum tugagach arxivga o‘tadi, tarix o‘chmaydi.

## 5. UX tartib va matn standartlari

- Har sahifada bitta asosiy CTA; ikkilamchi harakatlar vizual jihatdan sokinroq.
- Tugma nomlari fe’l bilan: `Boshlash`, `Davom etish`, `Ko‘rish`, `Da’vo qilish` o‘rniga tabiiy o‘zbekcha `Mukofotni olish`.
- Bir xil tushuncha uchun bir xil so‘z ishlatilsin: `TAP`, `missiya`, `olam`, `topilma`, `kolleksiya`, `klan`.
- Har bir progress panelida `joriy / jami` ko‘rsatkichi bo‘lsin.
- Bo‘sh holatlarda nima qilish kerakligi yozilsin; faqat “Ma’lumot yo‘q” demang.
- Loading, xato, offline, tugallangan va muddati tugagan holatlar loyihalansin.
- Animatsiya `prefers-reduced-motion` ni hurmat qilsin; mobil qurilmada 60fps maqsad, tab yashiringanda animatsiyalar pauza.
- Katta animatsiyalar o‘tkazib yuboriladigan bo‘lsin. Rangning o‘zi bilan status bildirilmasin.

## 6. Texnik arxitektura va ishonch chegaralari

**Frontend:** sahifa komponentlari, umumiy UI komponentlari, animatsiya qatlamlari va API client alohida papkalarda. Feature flag bilan bosqichma-bosqich yoqish.

**Backend authoritative:** GOLD, XP, inventar, streak, missiya claim, leaderboard, referral, clan score, boss progress va discovery claim server tomonidan tasdiqlanadi.

**Idempotency:** mukofot claim va event submit uchun idempotency key. Bir so‘rov qayta yuborilsa, ikki marta mukofot berilmasin.

**Audit:** item berish/olish, klan tadbiri natijalari va admin o‘zgarishlari audit logga yozilsin.

**Abuse prevention:** server rate-limit, Telegram initData tekshiruvi, sessiya ID, timestamp tekshiruvi, replay himoyasi, self-referral cheklovi.

**Database:** har yangi feature alohida migration; migration raqami, rollback, backup va test ko‘rsatmasi yozilsin. Eski API contractni tekshirmasdan o‘zgartirmang.

**Feature flags:** `egg_cinematic`, `realms`, `mission_galaxy`, `discovery_album`, `clan_events`, `world_boss` kabi flaglar. Ishlanmagan feature foydalanuvchiga faol ko‘rinmasin.

## 7. Amalga oshirish ketma-ketligi

| Bosqich | Ish | Natija / tekshiruv |
|---|---|---|
| 0 | Repo, API, DB, migration va mavjud UI auditi | Implemented / UI-only / backend-needed / planned jadvali |
| 1 | Navigatsiya va dizayn tizimi | 6 bandli sodda IA, mobil wireframe |
| 2 | Cinematic Egg Opening + Living Universe | Animatsiya, skip, reduced-motion, performance |
| 3 | Discovery Album + Legendary Drops | Inventar UI, rarity va ehtimol matni, server claim contract |
| 4 | Mission Galaxy + Daily Expedition + Streak | Missiya holatlari, muddatlar, server progress |
| 5 | World Egg Boss + Clan Wars | Yangi API/migration, anti-abuse, audit |
| 6 | Secret Discoveries + Seasonal Pass | Hintlar, albom integratsiyasi, arxiv |
| 7 | QA va release | build, lint, unit/integration, mobile, accessibility, abuse test |

**Har bosqich tugamaguncha keyingisini boshlamang**, faqat mustaqil UI prototip bo‘lsa feature flag ostida parallel ishlashi mumkin.

## 8. Qabul qilish mezonlari

- Yangi foydalanuvchi 10 soniya ichida bugungi asosiy harakatni topa oladi.
- Asosiy navigatsiya 6 banddan oshmaydi.
- Bitta ekranda bir nechta raqobatdosh asosiy CTA yo‘q.
- Barcha yangi funksiyalarda empty/loading/error/success holatlari mavjud.
- Mukofotlar, inventar va progress serverdan tasdiqlanadi.
- Animatsiyalarni o‘tkazib yuborish va reduced-motion ishlaydi.
- 360px kenglikdagi mobil ekranda gorizontal scroll yo‘q.
- Build, test va API contract tekshiruvlari muvaffaqiyatli.
- Demo/maket ma’lumot real mukofot sifatida ko‘rsatilmaydi.
- Ishlanmagan funksiya “tez orada” deb aniq belgilanadi yoki yashiriladi.

## 9. Keyingi AI uchun qat’iy ko‘rsatma

Avval `README`, `ARCHITECTURE`, `FEATURE_STATUS`, `DECISIONS`, `NEXT_AI_HANDOFF` va shu hujjatni o‘qi. Keyin kodni tekshir. Mavjud ishlaydigan oqimlarni buzma. Avval status jadvalini yangila, so‘ng bitta bosqichni tugatib test qil. Hujjatda rejalashtirilgan funksiyani kodda mavjud deb da’vo qilma. Backend yoki DB talab qiladigan feature uchun faqat frontend maketini tayyorlab, uni `UI-only` deb belgilash mumkin.
