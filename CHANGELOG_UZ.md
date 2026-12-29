## V153 — Tarjimalar
- O‘yinlar va tanga o‘tkazish matnlari 10 tilda.

## V152 — Xatolar
- O‘tkazma faqat tekshirilgan ID ga ketadi; takror yuborish xabari; band server uchun bir marta qayta urinish.
- Yangi raund oldingi mukofot yozilgach boshlanadi; “Yana o‘ynash” 0,7 s dan keyin yoqiladi.

## V151 — Janglar ulushi
- O‘tkazma balans va reytingga 100%, klan va davlat jangiga (klan sandig‘iga ham) 50%.

## V150 — O‘tkazma ta’siri
- Janglar va klan sandig‘ida o‘tkazmaning 70% i hisoblanadi; reyting va ligada 100%.

## V149 — O‘tkazma reytingga ta’sir qiladi
- Kunlik va minimal 1 000 limit olib tashlandi; total ham ko‘chadi; MAX tugmasi, qoidalar va qizil sabablar.

## V148 — Tanga o‘tkazish
- Profil: ID orqali tanga yuborish (min 1 000, kuniga 100 000, 2 kun o‘yindan keyin). Total o‘zgarmaydi.

## V147 — O‘yin ko‘rinishi
- Natija oynasi qoraytirildi; ajdar tepaga tegsa o‘lmaydi; Telegram “orqaga” tugmasi o‘yinni yopadi; sarlavha tagidagi bo‘sh chiziq tuzatildi.

## V146 — O‘yinlar barqarorligi
- O‘yin so‘rov kutmasdan boshlanadi, so‘rov xatoda bir marta qayta yuboriladi; chizish yengillashdi; mukofot testi qo‘shildi.

## V145 — Kosmik ovchi
- Mayda dushmanlar to‘dasi, o‘q otadigan katta maxluq, undan keyin uch qator o‘q.

## V144 — O‘yinlar
- 4 ta to‘liq ekranli o‘yin va server mukofoti (cloudflare/games.ts). Telefonda sinalmagan.

## V143 — Tarjimalar
- Tarjimasiz qolgan 17 ta matn 9 tilga qo‘shildi (Vazifalar, Qoidalar tugmasi, Do‘stlar mukofoti, xato xabari).

## V142 — Tillar
- Faqat tanlangan til yuklanadi. Birinchi ochilishda Telegram tili olinadi (qo‘llanmasa inglizcha).
- Tarjima s1–s4 fayllariga yoziladi; lang/ papkasi build paytida avtomatik yangilanadi.

## V141 — Tez ochilish
- Profil, Qoidalar, klan o‘yini, O‘yinlar va admin sahifasi kerak bo‘lganda (yoki bo‘sh vaqtda) yuklanadi.

## V140 — Kuchaytirish tugmalari
- So‘rov ketayotganda bir tugmani qayta bosish ikkinchi xaridni qilmaydi; tugma vaqtincha o‘chadi.
- Kuchaytirish yoki kunlik bonus bajarilmasa, o‘yinchiga xabar chiqadi.
- Admin xabarini ketma-ket ikki marta yuborish bloklandi.

## V139 — Qolgan joylar
- Airdrop: xato ko‘rinadi, takror bosish bloklanadi.
- Ligalar: boshqa liga ochilganda yuklanish holati ko‘rinadi.
- Klan yulduzlar o‘yini: tushish maydoni kattalashdi, tutilgan yulduz yo‘qoladi, belgi kodda chizildi.
- Reyting uchun baza indeksi; klan jangi 60 soniya keshlanadi.

## V138 — Tezlik va xatolar
- Reyting bo‘limlari xotirada saqlanadi; xatodan keyin “Qayta urinish” reytingni ham yuklaydi.
- Do‘stlar so‘rovlari parallel yuklanadi.
- Ikki marta bosishdan takroriy so‘rov bloklandi; eski bo‘lim xatosi yangisida chiqmaydi.
- Profildagi takror statistika olib tashlandi; admin so‘rovi oddiy o‘yinchida qayta yuborilmaydi.
- Keraksiz Hub yuklanishi olib tashlandi; logo animatsiyasi transform’ga o‘tdi.

## V137 — Qoidalar sahifasi va bot qoidalari
- Profil'da "Qoidalar" tugmasi: pul turlari, asosiy o‘yin, passiv daromad, liga, davlatlar jangi, klan jangi, referal, vazifalar, airdrop va token sxemasi.
- Matnlar haqiqiy kod qiymatlaridan olingan (energiya 3/s, kunlik bonus 500–3 500, liga chegaralari, referal stavkalari, 5% ulush).
- Bot: /rules to‘liq qoidalar (uz, ru, en); /invite va /league eski GOLD va XP qiymatlaridan yangi tanga qiymatlariga o‘tkazildi.
- Token rejasi "taklif, tasdiqlanmagan" deb yozilgan; listing belgilanmagan; narx va'da qilinmaydi.
- Tuzatildi: bot /invite matni eski GOLD qoidasini ko‘rsatardi.
- Ochiq: qoidalar hozircha faqat o‘zbekchada (ru/en uchun tarjima kerak). Token rejasini ommaga e’lon qilishdan oldin huquqiy ekspertiza kerak.
- Tekshirildi: 47/47 test, build, Profil va Qoidalar skrinshoti.

## V136 — Barqarorlik va silliqlik (to'liq QA)
- Tuzatildi: "Klan jangi" ochilganda ilova qulardi (javob massiv emas edi, `rows.map` xatosi). Endi barcha ro'yxat javoblari massivga tekshiriladi (`arr`).
- Yangi: har bir bo'lim alohida himoyalangan (`Boundary`). Bitta bo'lim xato bersa, pastki menyu ishlashda davom etadi va "Qayta urinish" tugmasi chiqadi.
- QA: 320/360/390 px, barcha bo'limlar, Reyting ko'rinishlari, Do'stlar > Klan, Profil, o'yin kartalari. Qulash, gorizontal siljish va mock bo'shlig'i topilmadi.
- Tap stress (40 ta): uzun bloklanish yo'q (faqat birinchi chizishda 75 ms).
- Eslatma: TON Connect skripti unpkg.com dan yuklanadi (versiya belgilangan). Kelajakda o'z serveridan yuklash ishonchliroq.
- Tekshirildi: 47/47 test, build, QA.

## V135 — Liga raqamlari kumush rangda
- Liga tugmalaridagi raqamlar neytral kumush-kulrang (#C9CCD6) qilindi; qizil va ko'k ishlatilmaydi.
- Tekshirildi: 47/47 test, build, liga tugmalari skrinshoti.

## V134 — Liga raqamlari tuxum rangida
- Liga tugmalaridagi raqamlar (0+, 250,000+ ...) har bir liga tuxumining rangida: qizil tuxumlarda qizil, ko'k tuxumlarda ko'k.
- Tekshirildi: 47/47 test, build, liga tugmalari skrinshoti.

## V133 — Reyting ranglari tekshirildi
- O'rin medallari: 1-o'rin qizil, 2-o'rin ko'k, 3-o'rin to'q qizil (oldin 1 va 3 bir xil edi).
- Reyting ko'rinishlari (Liga, Davlatlar jangi, Klan jangi, Referal) mock ma'lumot bilan tekshirildi.
- Tekshirildi: 47/47 test, build, to'rt ko'rinish skrinshoti.

## V132 — Noto'g'ri ko'k ranglar tuzatildi
- Asli yashil yoki ko'k-yashil bo'lgan 28 ta rang yana yashil (zumrad) qilindi: onlayn nuqtasi, tugallangan sarlavhalar, "Tuxum poygasi" kartasi, Fx effektlari va boshqalar.
- Binafsha asllar ko'k bo'lib qoldi (ko'k aksent sifatida kelishilgan), asl ko'klar o'zgarmadi.
- Tekshirildi: 47/47 test, build, barcha 6 ta tab skrinshoti.
- Ochiq: tuxum rasmidagi (EggArt) 3-tier rangi hali ko'k; bu liga palitrasi sifatida qoldirildi.

## V131 — Tugallangan holat uchun yashil rang
- Yangi rang: zumrad yashil (#3DDC97), faqat tugallangan holatlarda: "Bajarildi", onlayn nuqtasi, yig'ilgan daromad sarlavhalari.
- Tuzatildi: ko'k rang yashil joylarga noto'g'ri tushgan edi (oldingi remapda yashil ko'kka aylangan).
- Tekshirildi: 47/47 test, build, Vazifalar skrinshoti.

## V130 — Liga tuxumlari asl dizaynda
- Reyting > Liga tugmalaridagi oddiy doiralar o'rniga asl tuxum rasmi (EggArt) ishlatiladi; har bir liga o'z tusida.
- Tekshirildi: 47/47 test, build, liga tugmalari skrinshoti.

## V129 — Do'st daromadidan 5%
- Har bir taklif qilingan do'stning o'yin daromadidan (tap va passiv) 5% taklif qiluvchiga qo'shiladi.
- Do'stning balansidan hech narsa ayirilmaydi. Do'st daromadi `earned` maydonida yig'iladi, taklif qiluvchi uni o'z sinxronizatsiyasida oladi.
- Ikki marta to'lov bo'lmaydi: `refShare` oldin to'langan qismni eslab qoladi.
- Hozircha 15 000–30 000 tanga darajali mukofot ham saqlangan. Shu ikkisini birga qoldirish kerakligi tasdiqlanmagan.
- Tekshirildi: 47/47 test (5% va do'st balansi testi bilan), build.

## V128 — Do'st mukofoti: darajali tanga
- Eski do'st mukofoti (GOLD 100/200/300 va zanjir 20 000/5 000/100 000) olib tashlandi.
- Yangi: har bir faol do'st (1000 tap + 2 kun o'yin) uchun stavka taklif qilingan do'stlar soniga qarab:
  0–50: 15 000 tanga; 51–100: 20 000; 101–200: 25 000; 200 dan ko'p: 30 000.
- Daraja oshsa, barcha do'stlar yangi stavka bo'yicha to'lanadi (oldingilar ham). To'lov farq sifatida beriladi, ikki marta to'lanmaydi.
- Do'stga alohida bonus (5 000) yo'q, chunki yangi shartlarda ko'rsatilmagan.
- Do'stlar ekrani yangi darajalarni ko'rsatadi; raqamlar server bilan bir manbadan (`friendRate`).
- Tekshirildi: 46/46 test (darajalar birlik testi bilan), build, Do'stlar skrinshoti. Zanjir to'lovi (wallet) uchun to'liq integratsion test hali yo'q.
- Ochiq: yangi matnlar faqat o'zbekchada; "50 gacha" chegarasi 50 ta do'stni 15 000 ga kiritadi, 51 dan 20 000.

## V127 — Reyting tartibi va obuna vazifalari
- Reyting yuqori qatori: Ligalar, Davlatlar jangi, Klan jangi, Referal. Davlatlar jangi endi Liga ichida emas, alohida bo'lim.
- Liga ichidagi sub-tab (Liga / Davlatlar jangi) olib tashlandi.
- Vazifalar: kanal va guruhga obuna ikkita alohida missiya. Guruh missiyasi kanal missiyasidan keyin ochiladi.
- Tekshirildi: 45/45 test, build, Reyting va Vazifalar skrinshotlari.
- Ochiq: referal mukofotlari ikki tizimda (GOLD va tanga) — soddalashtirish kerak.

## V126 — Reyting va Vazifalar qayta tuzildi
- Reyting: "Galaktika" olib tashlandi; "Davlatlar jangi" Liga'dan keyin 2-o'rinda.
- Vazifalar: faqat 6 ta vazifa: kanal va guruhga obuna, birinchi tuxumni ochish, 5 ta do'st, 10 ta do'st, davlatga qo'shilish, klanga qo'shilish. Yutuqlar, Kolleksiya va "Cheksiz galaktika" olib tashlandi.
- Server: vazifalar har biri haqiqiy holat bo'yicha tekshiriladi (kanal a'zoligi Telegram orqali, do'stlar soni tasdiqlangan referal orqali, davlat va klan wallet/a'zolik orqali). Mukofot bir marta beriladi. Eski login, egg va academy vazifalari olib tashlandi.
- Eslatma: kanal obunasining 5000 tanga mukofoti avvalgidek `/api/coins/join` orqali beriladi; vazifa faqat XP beradi, shuning uchun takror to'lov yo'q.
- Tekshirildi: 45/45 test, build, Reyting va Vazifalar skrinshotlari.
- Ochiq: yangi vazifa nomlari hozircha faqat o'zbekchada (boshqa tillarda o'zbekcha chiqadi). Do'stlar dizayni aniq ko'rsatma kutmoqda.

## V125 — Butun ilova: qora-qizil-ko'k
- Tuxum (EggArt): barcha 6 liga uchun yorug'lik, tana va chiziq ranglari qizil/ko'k/qora qilindi.
- Barcha sahifalarda (CSS va TSX) oltin va binafsha ranglar qizil-qora va ko'k oilasiga o'tkazildi. Neytral oq va kulrang o'zgarmadi, qora fonlar qora qoldi.
- Tuzatildi (mock): admin API javobi 403 emas edi, Profil ochilganda ilova xato sahifasiga tushardi. Ilova ham shunday javobga chidamli bo'lishi kerak (ochiq vazifa).
- Tekshirildi: 45/45 test, build, 6 ta bo'limning skrinshoti.
- Ochiq: ilova ikonkasi (icon-180.png) hali oltin; "Unexpected token '<'" xabari bir endpointda (mock sababli bo'lishi mumkin).

## V124 — Qora-qizil-ko'k palitra
- Yangi `frontend/src/theme.css`: qora asosiy rang (~80%), qizil va ko'k aksent (har biri ~10%).
- Asosiy tugmalarda (BUGUNGI TUXUMNI OCHISH, Kuchaytirish, Kunlik bonus) qizil-qora chaqmoq chizig'i; animatsiya faqat opacity bilan (tez).
- Tuxum va orqa fon yorug'ligi qizil/ko'k soyaga o'tkazildi.
- Ochiq: tuxum rasmining o'zi to'q sariq; "tayyor" holatdagi tugmada eski oltin chiziq qolgan.

## V123 — Yuklash tezligi va tuzatishlar
- Asosiy JS dan “Wow” bo‘limi ajratildi: Confetti va overlay yordamchilari `Overlay.tsx` ga chiqarildi, shuning uchun Wow endi haqiqatan alohida yuklanadi (build ogohlantirishi yo‘qoldi).
- Tuzatildi: “Tez kunda” yorlig‘i tarjima qilinmasdi (faqat uz/ru/en), endi barcha tillarda `t()` orqali chiqadi.
- Tekshirildi: 45/45 test, `npm run build` xatosiz.
- Ochiq: tarjimalar (s1–s4, ~150 KB) barcha 10 tilda bir vaqtda yuklanadi; tilga qarab bo‘lib yuklash keyingi bosqichda.

## V122 — Tezlik va xatolar
- Tuxum rasmi bo‘laklab chiziladi: ochilganda va liga oshganda ekran qotmaydi.
- Tuzatildi: internet sustligida bo‘lim almashtirilsa, yuborilmagan taplar yo‘qolardi.
- Tuzatildi: “Siz yo‘qligingizda yig‘ildi” har bo‘lim almashganda chiqishi mumkin edi.
- Tap paytida o‘zgarmagan yozuvlar qayta chizilmaydi; reyting so‘rovlari parallel.
- Tekshirildi: 45 test va `npm run build`. Telefonda tekshirilmagan.

## V121 — Reyting kataklari
- Reyting, liga, davlatlar va klanlar ro‘yxatida har bir qator alohida katakda; o‘rin raqami nishonda (1–3: oltin, kumush, bronza).
- Boshqa oddiy qatorlar ham katak ko‘rinishiga o‘tkazildi.
- Davlat bayrog‘i emojilari o‘rniga kod bilan chizilgan davlat kodi nishonlari.
- Admin panelida “Hammaga xabar”: cron orqali daqiqasiga 40 tadan yuboriladi.
- /start: yangi salomlashuv kartasi, Mini App tugmasi va buyruq tugmalari birdan chiqadi.
- Omad bo‘limidagi o‘yinlar olib tashlandi; “O‘yinlar” bo‘limida 6 ta “Tez kunda” kartasi.
- Yulduzlar yo‘li va Tuxum xotirasi olib tashlandi.
- G‘olib davlat mukofoti 10 000 dan 50 000 tangaga oshirildi.
- Barcha davlatlar qo‘shildi; qidiruv nom yoki kod bo‘yicha ishlaydi.
- O‘tgan hafta g‘olibi “Xo‘jayin davlat” sifatida alohida ko‘rsatiladi.
- `npm run build` va telefonda ko‘rinish tekshirilmagan.

## V108 — Airdrop Profil sahifasiga ko‘chirildi, token taqsimoti qo‘shildi
- O‘zgartirildi: Airdrop oynasi Asosiy sahifadan Profil sahifasiga ko‘chirildi (Vazifalar, Do‘stlar, Klanlar tablari bilan). Asosiy sahifada faqat Kuchaytirish va Kunlik bonus tugmalari qoldi.
- Qo‘shildi: Profil sahifasida “Token taqsimoti — boshlang‘ich reja” bloki (token: XKM): jami 500 000 000, Airdrop va o‘yinchilar 60%, loyiha va ekotizim 15%, likvidlik 10%, jamoa 10%, marketing 5%.
- Ogohlantirish: bu reja, kafolat emas. Token hali chiqarilmagan; miqdorlar “Token narxi yoki miqdori va’da qilinmaydi” qoidasi bilan ziddiyatda, shuning uchun chiqarishdan oldin tasdiqlash kerak.
- Tuzatildi: Airdrop ichidagi tugmalar endi Profil sahifasida ishlaydi; kanal tekshiruvi va klan sandig‘i serverdan keyin profilni yangilaydi.
- Tekshirildi: yangi kod TypeScript bilan nomlar va prop mosligi bo‘yicha tekshirildi; 7 ta yangi i18n qatori 10 ustunga mos.
- Tekshirilmagan: haqiqiy `npm run build` (tarmoq yo‘q) va telefonda ko‘rinish. Yangi tarjimalarni ona tilli odam tekshirishi kerak.

## V107 — Bo‘limlarni joy-joyiga ajratish
- O‘zgartirildi: Echo Hunt (sirli signal) Omad sahifasidan Asosiy sahifaga ko‘chirildi — tuxum ekranining yuqori qatorida kichik ⌁ tugma, hikoya parchasi pastdagi oynada ochiladi.
- O‘zgartirildi: Yulduzlar yo‘li, 5 olam va Tuxum xotirasi Omad sahifasidan Vazifalar sahifasining “Bugungi vazifalar” bo‘limi tepasiga ko‘chirildi.
- O‘zgartirildi: Klan Starfall Vazifalar sahifasidan Do‘stlar → Klan bo‘limiga ko‘chirildi.
- Omad sahifasida qoldi: Boss/Jang/Shaxta (Hub), kosmik mashqlar (Meteor, Rift Run, Hikoya, Ochilish) va kosmik ob-havo.
- Tekshirildi: yangi kod TypeScript bilan sintaktik va nomlar bo‘yicha tekshirildi; prop mosligi tasdiqlandi.
- Tekshirilmagan: haqiqiy `npm run build` (tarmoq yo‘q) va telefonda ko‘rinish. Mavsumiy sarguzasht previewi kodda topilmadi — alohida qo‘shilishi kerak.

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

## V99 (2026-12-28)
- Star Trail, Egg Memory, Realm Rift va Clan Starfall ishlaydigan o‘yinlarga aylantirildi (mukofotsiz, faqat qurilmada).
- Tekshirildi: testlar 42/42, esbuild. Tekshirilmagan: npm run build, telefonda sinov.

## V100 (2026-12-28)
- Haftalik davlatlar jangi: bosh ekranda tugma, VS paneli, hisob har dushanba 00:00 UTC dan yangilanadi.
- Tekshirilmagan: npm run build, telefonda sinov.

## V101 (2026-12-28)
- Davlatlar jangi: otgan hafta golibi korsatiladi; golib davlatda 1000+ tanga yiggan oyinchiga bir marta +10000 tanga.
- Tekshirildi: testlar 44/44, esbuild. Tekshirilmagan: npm run build, telefonda sinov.

## V102 (2026-12-28)
- Har bir oyinchi bitta oz davlatini yaratishi va taklif havolasi yuborishi mumkin. Migratsiya 0013_custom_countries.sql.
- Tekshirildi: testlar, esbuild. Tekshirilmagan: npm run build, Telegramda havola sinovi.

## V103 (2026-12-28)
- Dostlar bolimi ixchamlashtirildi: ulashish tepada, mukofotlar royxati aniq raqamlar bilan.

## V105 (2026-12-28)
- Golden World olib tashlandi.

## V106 (2026-12-28)
- Pastki menyu 6 bolim: Asosiy, Reyting, Profil, Omad, Dostlar, Vazifalar.
