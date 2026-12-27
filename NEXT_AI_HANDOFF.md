# NEXT AI — GOLDEN EGG TOPSHIRIG‘I

**Birinchi bo‘lib o‘qing:** `docs/V35_READ_FIRST_UZ.md`. Unda barcha yangi vizual imkoniyatlar qayerda joylashgani, o‘yinchi chalkashmasligi uchun UI tartibi va hali serverga ulanmagan qismlar aniq ko‘rsatilgan.

## Hozirgi bosqich
V35 — tartiblangan vizual WOW pack. V34 da yaratilgan imkoniyatlar mavjud bo‘limlarga mantiqan joylashtirilgan va hujjatlashtirilgan. Bu bosqichda Worker/API/DB yoki GOLD/XP mukofot qoidalarini o‘zgartirmang.

## Majburiy ish tartibi
1. `docs/V35_READ_FIRST_UZ.md` ni to‘liq o‘qing.
2. `docs/V34_VISUAL_WOW_HANDOFF_UZ.md` va `docs/FEATURE_STATUS.md` bilan solishtiring.
3. Frontendni Android Telegram WebViewda 320/360/390 px da tekshiring.
4. `cd frontend && npm install --no-audit --no-fund && npm run build` bajaring va barcha xatolarni tuzating.
5. Keyin featurelarni bittadan backendga ulang: Echo Hunt → Star Trail → Realm Rift → Egg Memory → Clan Starfall → Seasonal Adventure.
6. Har bir feature uchun API/DB, ruxsat, idempotency, rate limit, audit log va testlarni alohida bajaring.
7. Previewni real funksiya deb ko‘rsatmang. Server tasdig‘isiz GOLD/XP bermang.
8. Hamma o‘zgarishlarni `CHANGELOG_UZ.md`, `docs/FEATURE_STATUS.md` va handoff hujjatlarida qayd eting.

## Muhim
- Yangi navigatsiya tugmalarini sababsiz ko‘paytirmang.
- Bosh sahifa = asosiy o‘yin + tezkor sirli signal/combo.
- Vazifalar = Star Trail + 5 olam + Egg Memory + kundalik vazifalar + yutuqlar + kolleksiya.
- Do‘stlar = takliflar + klan + Clan Starfall.
- Hozircha barcha yangi kashfiyotlar vizual preview. Backend integratsiyasi hali bajarilishi kerak.

## V37 qo‘shimcha
Yangi vazifalar va tartib uchun birinchi bo‘lib `docs/V37_ULTIMATE_WOW_MASTER_UZ.md` hamda `docs/NEXT_AI_HANDOFF_V37_UZ.md` ni o‘qing.


## V38 yangi topshiriq
Eng yangi qo'shimcha talablar uchun birinchi bo'lib `docs/V38_COSMIC_WOW_EXPANSION_UZ.md` va `docs/NEXT_AI_HANDOFF_V38_UZ.md` ni o'qing. V38 faqat frontend WOW/UX bosqichidir; backend, DB, mukofot va token qoidalariga tegmang.
