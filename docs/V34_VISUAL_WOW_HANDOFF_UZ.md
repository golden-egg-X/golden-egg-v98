# GOLDEN EGG V34 — VISUAL WOW PACK VA KEYINGI AI TOPSHIRIG‘I

## Ushbu bosqichning chegarasi
V34 da faqat frontend vizual tajribasi va keyingi AI uchun aniq topshiriqlar qo‘shildi. Worker, API, DB migration, GOLD/XP iqtisodiyoti, Telegram auth va mavjud reward qoidalari o‘zgartirilmadi.

## V34 da kodga qo‘shilgan UI
1. **Echo Hunt preview** — bosh sahifada pulse signal tugmasi; bosilganda original lore parcha ochiladi. Bu hozircha preview, kunlik signal serverda saqlanmaydi.
2. **Combo Constellation** — mavjud `combo` state 1 dan katta bo‘lganda yulduz nuqtalari va chiziqlar ko‘rinadi. Faqat kosmetik feedback.
3. **Star Trail preview** — Missiyalar sahifasida uch bosqichli yo‘l: portal, tuxum, xotira. Progress serverga ulanmagan; status matnlari preview/rejalashtirilgan.
4. **Realm Rift preview** — Bronze Grove, Silver Tides, Golden Citadel, Crystal Expanse, Cosmic Rift. Kartani tanlash faqat lokal ko‘rinish previewini o‘zgartiradi; realm unlock qilmaydi.
5. **Egg Memory preview** — tuxum xotiralari uchun 6 elementli vizual vitrina. Bu inventar emas va haqiqiy egalikni bildirmaydi.
6. **Clan Starfall preview** — Friends/Klan sahifasida yulduz yomg‘iri. Klan nomi/a’zolar soni mavjud clan API javobidan olinadi; osmon progressi dekorativ.
7. Kichik ekranlar, `prefers-reduced-motion`, glow, reveal va hover/press micro-interaction stillari qo‘shildi.

## Muhim audit eslatmalari
- V34 da yangi API endpoint yoki DB migration yo‘q.
- Echo Hunt kundalik topilmasi, Star Trail progressi, realm unlock, Egg Memory inventari va Clan Starfall hissa/progressi backend-required bo‘lib qoladi.
- Egg Memory kartalari demo/preview. Ularni real owned deb qabul qilmang.
- Realm tanlash faqat React state; sahifa yangilanganda saqlanmaydi.
- V34 animatsiyalari CSS transform/opacity va cheklangan DOM elementlardan foydalanadi; doimiy canvas/WebGL yo‘q.

## Keyingi AI bajarishi kerak
1. `docs/V33_MASTER_PLAN_UZ.md` va `docs/V33_AI_EXECUTION_ORDER_UZ.md` ni o‘qi.
2. V34 UI ni Android Telegram WebViewda 320/360/390 px kengliklarda vizual tekshir.
3. `npm install` va `npm run build` bajar; bu ZIP tayyorlanganda dependency o‘rnatish vaqt chegarasidan oshgani uchun build tasdiqlanmagan.
4. Combo constellation ko‘rinishini real combo holatlari bilan tekshir; combo tugaganda komponent DOMdan chiqishini va timer/listener leak yo‘qligini tasdiqla.
5. Echo Hunt, Star Trail, Realm Rift va Egg Memory uchun avval API contract + DB model + idempotency/rate-limit/security rejasini yoz; keyin alohida backend bosqichida amalga oshir.
6. Clan Starfall faqat mavjud clan API bilan cheklanmasin: umumiy hissa uchun server endpoint, atomar progress, audit log va abuse test zarur.
7. Haqiqiy server inventory/realm unlock bo‘lmaguncha preview labelini olib tashlama.
8. `CHANGELOG_UZ.md`, `docs/FEATURE_STATUS.md`, `NEXT_AI_HANDOFF.md` ni har bir keyingi bosqichda yangila.

## Build holati
`frontend/npm run build` urinishida `react`, `lucide-react` va Vite type paketlari o‘rnatilmagani sababli TypeScript tekshiruvi to‘xtadi. `npm install --no-audit --no-fund` ham bajarish vaqt chegarasidan oshdi. Shu sabab V34 production build VERIFIED emas. Bu xatolar koddagi sintaksis xatosi deb talqin qilinmasin; dependency o‘rnatib buildni qayta bajaring.
