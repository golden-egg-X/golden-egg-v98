# Deploy (GitHub → Cloudflare)

1. ZIP’ni oching. Ichidagi fayllarni (ZIP’ning o‘zini emas) repozitoriy ildiziga yuklang: `package.json` va `wrangler.jsonc` eng yuqorida tursin. Eski fayllar ustiga yozilsin.
2. Cloudflare → Workers → `golden-egg-xkm` → Settings → Build: Root directory `/`, Deploy command `npx wrangler deploy`. Build command bo‘sh bo‘lsa ham bo‘ladi (`wrangler.jsonc` o‘zi build qiladi).
3. Settings → Variables and Secrets (Build bo‘limidagi emas, Worker’ning o‘zidagi): `TELEGRAM_BOT_TOKEN` — Secret. So‘ng Deploy bosing.
4. Ixtiyoriy: `MINI_APP_URL` (BotFather’dagi `https://t.me/bot/app` havolasi; referal uchun kerak), `ADMIN_TELEGRAM_IDS` (vergul bilan).
5. Brauzerda `https://<worker-manzili>/health` → `ok`, keyin `/setup` → uchta belgi.
6. Botga `/start` yozing va o‘yinni oching.

Xato bo‘lsa, build logining oxirgi 20 qatorini yoki skrinshotni yuboring. Token’ni hech kimga, chatga ham yubormang.

## Deploydan oldin tekshiruv (V50)
1. Node 22 yoki yangiroq. Lokal: `npm install`, `npm test` (31/31), `npm run build`.
2. Deploy: `npx wrangler deploy`. D1 bazasi avtomatik yaratiladi, jadvallarni Worker o‘zi ochadi (`npm run migrate` shart emas).
3. Ishlagach: `/health` → `ok`; `/setup` → belgilar; botga `/start`.
4. `DEV_AUTH` ni productionda o‘rnatmang.
5. `package-lock.json` fayllarini ham repozitoriyga yuklang.

## Bepul tarif (Workers Free) limitlari
- Kuniga 100 000 so‘rov, D1: 5 million qator o‘qish va 100 000 qator yozish. Limit 00:00 UTC da yangilanadi.
- Cloudflare → D1 → golden-egg-db → Metrics orqali sarfni kuzating.
- Reyting 60 soniya keshlanadi (`LEADERBOARD_CACHE_SECONDS`, `wrangler.jsonc`).
- Foydalanuvchilar ko‘paysa, birinchi navbatda reyting uchun yig‘ma jadval qo‘shing yoki Paid tarifga o‘ting.
