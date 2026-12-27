# GOLDEN EGG V35 — AVVAL SHUNI O‘QING

## Maqsad
V35 — V34 da qo‘shilgan barcha WOW vizual imkoniyatlarini bitta tushunarli tartibda jamlaydigan handoff bosqichi. Mavjud o‘yin oqimi, Telegram autentifikatsiyasi, server tasdiqlaydigan GOLD/XP mukofotlari va API qoidalari o‘zgartirilmagan.

## O‘yinchi qayerdan nimani topadi?

| Tartib | Joylashuv | Imkoniyat | O‘yinchiga ko‘rinishi |
|---|---|---|---|
| 1 | Bosh sahifa | Oltin tuxum, zarba, oltin portlash, combo | Asosiy o‘yin markazi |
| 2 | Bosh sahifa | Combo Constellation | Ketma-ket tap paytida yulduz turkumi |
| 3 | Bosh sahifa | Echo Hunt | Sirli signal tugmasi va hikoya parchasi |
| 4 | Vazifalar | Star Trail | 3 bekatli sarguzasht yo‘li |
| 5 | Vazifalar | Realm Rift | 5 olam kartasi va tanlangan olam previewi |
| 6 | Vazifalar | Egg Memory | 6 tuxumli kashfiyot albomi |
| 7 | Do‘stlar | Clan Starfall | Klan nomi/a’zolari va dekorativ yulduz yomg‘iri |
| 8 | Vazifalar | Mavsumiy sarguzasht | Qishki yulduzlar previewi |

## Chalkashmaslik uchun qat’iy qoidalar
1. Pastki navigatsiyada mavjud bo‘lim nomlari saqlanadi: Bosh sahifa, Vazifalar, Do‘stlar, Reyting, DAO, Profil.
2. Bosh sahifa faqat asosiy tuxum o‘yini va tezkor kashfiyotlar uchun.
3. Vazifalar sahifasida sarguzasht yo‘li, olamlar, tuxum xotiralari, kundalik vazifalar, yutuqlar va kolleksiya shu tartibda turadi.
4. Do‘stlar sahifasida takliflar va klan bilan bog‘liq narsalar, jumladan Clan Starfall joylashadi.
5. Har bir hali serverga ulanmagan imkoniyatda PREVIEW / rejalashtirilgan holati aniq yozilishi shart. Qulflangan narsa ochilgandek ko‘rsatilmasin.
6. Demo tuxumlar haqiqiy inventar yoki foydalanuvchiga tegishli aktiv deb ko‘rsatilmasin.
7. Vizual animatsiya GOLD, XP, reyting, topshiriq bajarilishi yoki klan hissasini o‘zgartirmaydi.
8. Yangi imkoniyatlar mavjud bo‘limlarga joylashtirilsin; navigatsiyaga yangi tugma qo‘shishdan oldin takroriy vazifa yoki chalkashlik yo‘qligi tekshirilsin.

## Holat

### Frontendda mavjud vizual/preview
- Tuxum tap animatsiyasi, zarba, zarrachalar, shockwave va bosqich yorqinlashuvi.
- Combo Constellation.
- Echo Hunt lore preview.
- Star Trail uch bekatli preview.
- Realm Rift besh olam kartasi.
- Egg Memory olti elementli galereya.
- Clan Starfall yulduz yomg‘iri.
- Qishki mavsum previewi.
- Kichik ekran va `prefers-reduced-motion` uchun CSS qoidalari.

### Hali to‘liq funksional emas — keyingi AI vazifasi
- Echo Hunt kunlik signalini serverda berish/saqlash.
- Star Trail progressini serverda yuritish.
- Realm unlock va tanlovni serverda saqlash.
- Egg Memory haqiqiy inventarini API bilan bog‘lash.
- Clan Starfall uchun atomar hissa, progress, audit va suiiste’molga qarshi tekshiruv.
- Mavsumiy tadbirlar uchun muddat, progress va server mukofotlari.

## Keyingi AI bajarish tartibi
1. `README.md`, `docs/V33_MASTER_PLAN_UZ.md`, `docs/V33_AI_EXECUTION_ORDER_UZ.md` va ushbu faylni o‘qi.
2. `frontend/src/App.tsx` dagi bo‘limlarni jadvaldagi joylashuv bilan solishtir; takroriy yoki noto‘g‘ri joylashgan bloklarni ko‘chirishdan oldin mavjud state/API bog‘liqligini tekshir.
3. Android Telegram WebView o‘lchamlari 320, 360, 390 px da tekshir.
4. `cd frontend && npm install --no-audit --no-fund && npm run build` bajar.
5. Animatsiyalarni `prefers-reduced-motion` bilan va uzoq sessiyada timer/listener leak bo‘lmasligini tekshir.
6. Backendga ulashdan oldin har bir feature uchun API contract, DB migration, idempotency, rate limit, authorization, audit va test rejasini yoz.
7. Server tasdiqlamaguncha hech qanday previewni real reward, inventar, unlock yoki progress deb ko‘rsatma.
8. Har bir o‘zgarishdan keyin `CHANGELOG_UZ.md`, `docs/FEATURE_STATUS.md` va `NEXT_AI_HANDOFF.md` yangilansin.

## Build holati
V35 arxivi tayyorlanayotgan paytda production build qayta tasdiqlanmadi. Buildni keyingi muhitda dependency o‘rnatilgach albatta bajarish kerak.
