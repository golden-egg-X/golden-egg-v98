# GOLDEN EGG V30 — NEBULA WOW / NEXT AI IMPLEMENTATION NOTES

**Maqsad:** V29 loyihasini buzmasdan, ko‘proq “wow” hissi, qayta kirishga arziydigan original missiyalar va qulay mobil UX qo‘shish. Bu versiyada frontend animatsiyalari mavjud markupdan foydalanadi; yangi server mukofoti yoki iqtisodiy qoida kiritilmaydi.

## V30 da bajarilgan vizual qo‘shimchalar
- Portal orbitlari ikki qatlamda qarama-qarshi yo‘nalishda aylanadi.
- Portal runalari yengil nafas olish va yaltirash animatsiyasiga ega.
- Uchta energiya halqasi navbatma-navbat pulsatsiya qiladi.
- Tuxum halosi nafas oladi, yaltirash chizig‘i tuxum ustidan sirg‘aladi.
- 100 / 500 / 1,000 TAP vizual bosqichlarida aura kuchayadi.
- Uyg‘ongan tuxum sokin suzadi; combo belgisi olovdek miltillaydi.
- 320–380px ekranlarda effektlar ixchamlashtiriladi.
- `prefers-reduced-motion` barcha yangi harakatlarni o‘chiradi.
- Faqat CSS o‘zgartirildi; API, DB, GOLD/XP, streak va claim mantig‘iga tegilmadi.

## Yangi original “WOW” g‘oyalar — keyingi AI amalga oshirsin

### 1. EGG AWAKENING — 1.2 soniyalik kino
Server `/api/game/open-egg` muvaffaqiyatli javob berganidan keyingina ishga tushadi:
1. Portal tashqi halqasi chiziladi.
2. Runalar tuxum atrofida aylanadi.
3. Tuxum ichidan nur yorib chiqadi.
4. Qobiq bo‘laklari tashqariga uchadi (DOM elementlar soni qat’iy cheklangan).
5. Mukofot kartasi ko‘rinadi.
Animatsiya skip tugmasiga ega bo‘lsin; foydalanuvchi boshqa tabga o‘tsa bloklamasin. Server javobi kelmasdan mukofot ko‘rsatmasin.

### 2. FIVE REALMS — tuxum olamlari
- **Ember Realm:** yaltirayotgan cho‘g‘lar va issiq rangli aura.
- **Aurora Realm:** yashil-ko‘k yorug‘lik pardasi.
- **Crystal Realm:** geometrik kristall chaqnashlari.
- **Nebula Realm:** binafsha yulduz changi va sekin tuman.
- **Solar Realm:** quyosh toji va radial nur.
Bular kosmetik skinlar. Qulfni ochish huquqi faqat serverdan olinadi. Hozircha backendda yo‘q realmni “ochildi” deb ko‘rsatma.

### 3. CONSTELLATION QUEST — missiya xaritasi
Yulduzlar bilan bog‘langan 5 ta tugun:
- First Spark — birinchi bepul tuxum.
- Portal Scout — bugungi realm bilan tanishish.
- Star Collector — mavjud kunlik vazifalarni bajarish.
- Team Beacon — klan maqsadiga hissa qo‘shish.
- Lore Hunter — kolleksiyadagi lore kartani ko‘rish.
Har bir tugunda shart, progress, holat va mukofot aniq ko‘rsatiladi. Progress mavjud API dan keladi; UI o‘zi progress yasamaydi. API yetishmasa, backend kontraktini hujjatlashtir va alohida migration/test rejasini yoz.

### 4. DAILY EXPEDITION — bitta kunlik sarguzasht
Bosh sahifada bitta asosiy kartochka: sarlavha, qisqa maqsad, progress, reset vaqti (aniq timezone), bajarilgan holat. Streak yo‘qolishi bilan qo‘rqitish yoki soxta countdown yo‘q.

### 5. WORLD EGG BOSS — hamjamiyatning umumiy maqsadi
Bitta katta tuxum, global progress chizig‘i, shaxsiy hissa, yakun vaqti, qatnashish sharti. Barcha qiymatlar server-authoritative. Pul tikish, pullik tasodifiy mukofot, cash-out yoki foydalanuvchi hissasiga qarab soxta daromad va’dasi bo‘lmasin. Backend API mavjud bo‘lmaguncha faqat “reja” deb belgila.

### 6. DISCOVERY ALBUM — topilmalar galereyasi
Tuxum skinlari, avatar ramkalari, emote va lore kartalar uchun ixcham grid. Har bir elementda rarity, kelib chiqish va unlock sharti. Qulflangan predmetlar aniq shartni ko‘rsatsin; soxta “deyarli sizniki” manipulyatsiyasi bo‘lmasin.

### 7. JUDA QULAY UX
- Tap tugmasi bir qo‘l bilan bosishga mos, kamida 48px interaktiv target.
- Sound va haptics sozlamalari alohida; default holatda sound OFF.
- Loading skeleton, bo‘sh holat, retry va tarmoq uzilgandagi xabar.
- Effektlar 1.5 soniyadan uzun bo‘lmasin, skip mavjud bo‘lsin.
- Animatsiya `visibilitychange` paytida to‘xtasin; komponent unmount bo‘lganda timer/listener tozalansin.
- Past quvvatli telefonlarda particle count 50% kamayadi.
- Har qanday yangi tugma haqiqiy actionga ulangan bo‘lsin; “tez orada” funksiyasi disabled va izohli bo‘lsin.

## Texnik va halollik qoidalari
- Tap count, combo, localStorage yoki client clock mukofot huquqini isbotlamaydi.
- GOLD, XP, streak, referral, quest progress va boss hissasi serverda tekshiriladi.
- Telegram `initData` autentifikatsiyasi saqlanadi.
- Reward ledger atomar va idempotent bo‘lishi kerak.
- Mavjud API ni tekshirmasdan endpoint nomini taxmin qilib chaqirma.
- Notcoin/Hamster Kombat faqat janr ilhomi; ularning logotipi, san’ati, aniq UI yoki matnini ko‘chirma. GOLDEN EGG o‘z vizual tiliga ega bo‘lsin.
- O‘yin ichidagi GOLD/XP virtual birliklar; real pul yoki investitsiya daromadi sifatida taqdim etilmasin.

## Keyingi AI uchun bajarish tartibi
1. `README.md`, `NEXT_AI_HANDOFF.md`, `docs/ARCHITECTURE.md`, `docs/FEATURE_STATUS.md` va V27–V30 WOW hujjatlarini o‘qi.
2. Mavjud `App.tsx`, `style.css`, API route va DB schema ni tekshir.
3. V30 CSS ni saqlab, buildni ishga tushir.
4. Egg awakening reveal ni server muvaffaqiyat javobiga ulang.
5. Realm skins va collection gallery ni faqat mavjud server ma’lumotiga ulang.
6. Mission constellation uchun API yetishmovchiligini yoz; kerak bo‘lsa migration + backend + tests ni alohida bajaring.
7. `npm run build`, backend testlari va Cloudflare worker testlarini ishga tushir; natijalarni aniq qayd et.
8. `CHANGELOG_UZ.md`, `docs/FEATURE_STATUS.md`, `NEXT_AI_HANDOFF.md` ni yangila.

## Qabul mezonlari
- [ ] Mavjud o‘yin oqimi va API lar buzilmagan.
- [ ] Yangi animatsiyalar reduced-motion ni hurmat qiladi.
- [ ] Yangi mukofot yoki progress frontendda uydirilmagan.
- [ ] 320px mobil ekranda gorizontal scroll yo‘q.
- [ ] Barcha timer va listenerlar tozalanadi.
- [ ] Build/test natijalari real bajarilgan natijalar bilan qayd etilgan.
