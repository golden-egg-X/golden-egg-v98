# GOLDEN EGG V33 — NEXT AI EXECUTION ORDER

Bu hujjat ishni qanday tartibda bajarishni belgilaydi. `docs/V33_MASTER_PLAN_UZ.md` mahsulot bo‘yicha yagona to‘liq spetsifikatsiya.

## PHASE 0 — AUDIT (kodni o‘zgartirishdan oldin)
- `README.md`, `docs/ARCHITECTURE.md`, `docs/FEATURE_STATUS.md`, `docs/DECISIONS.md` ni o‘qi.
- `frontend/src/App.tsx`, `frontend/src/style.css`, `cloudflare/worker.ts`, `cloudflare/schema.ts`, `cloudflare/migrations/` va testlarni tekshir.
- Har bir feature uchun implemented / visual-only / spec-only / backend-required holatini tasdiqla.
- Mavjud endpoint yoki DB field bor deb taxmin qilma; koddan isbotla.

## PHASE 1 — VISUAL QA
- V27–V33 CSS qatlamlarini saqla; konfliktlarni tekshir.
- V33 classlaridan foydalanib, avval Star Trail va Egg Memory kabi oddiy UI previewlarini tayyorla.
- Echo Hunt, Combo Constellation va Realm Rift animatsiyalarini markup bilan bog‘la; animatsiya tapni to‘smasin.
- Clan Starfall UI faqat mavjud clan API bilan ishonchli ma’lumot olsa ishlasin.
- Reduced-motion, hidden tab pause, cleanup va mobil Telegram WebViewni tekshir.

## PHASE 2 — FRONTEND FLOW
- Birinchi navbatda Star Trail (3 qadam) va Egg Memory galereyasi.
- Keyin Echo Hunt va Realm Rift preview/unlock UI.
- So‘ng Combo Constellation visual feedback.
- Oxirida Clan Starfall; backend kontrakti tayyor bo‘lmasa faqat `Rejalashtirilgan` ko‘rinishida qoldir.
- Har sahifada empty/loading/error/success/locked holatlarini yoz.

## PHASE 3 — BACKEND (faqat zarur bo‘lsa)
- API kontraktini oldindan hujjatlashtir; mavjud API yetarli bo‘lsa yangi endpoint yaratma.
- Migration, schema, Worker handler, auth, validation, rate-limit, ledger va audit logni birga ko‘rib chiq.
- Kunlik reset server vaqtiga asoslangan bo‘lsin; duplicate claim bloklansin.
- Har bir mukofot server ledger orqali atomar yozilsin.

## PHASE 4 — TEST VA HISOBOT
- `npm install`/lockfile talablarini tekshir; keyin frontend buildni ishga tushir.
- Worker testlari va backend testlarini mavjud package/script ko‘rsatmalariga muvofiq bajар.
- 320px, 360px, 390px; Android Telegram WebView; reduced-motion; sekin tarmoq; tab hidden holatlarini tekshir.
- Bajarilmagan testni o‘tdi deb yozma. Xatolarni yashirma.
- O‘zgargan fayllar, test komandasi/natijasi, qolgan ishlar va xavflarni changelog/handoffga yoz.

## STOP QOIDALARI
- API yoki DB kontrakti yo‘q bo‘lsa, endpointni o‘zingcha to‘qima.
- Server javobi bo‘lmasa GOLD/XP/inventar/progressni oshirma.
- Mavjud kodni katta refactor qilma; kichik, izolyatsiyalangan o‘zgarishlar qil.
- Build/test muvaffaqiyatli bo‘lmaguncha `production-ready` demagin.
