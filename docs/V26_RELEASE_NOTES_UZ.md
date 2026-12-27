# v26 — Release notes (UZ)

## Nima o‘zgardi
- Bosh ekranda TAP soniga qarab tuxumning 4 bosqichli uyg‘onish progressi.
- 100 TAP: nur; 500 TAP: yoriq; 1,000 TAP: uyg‘onish vizuali.
- Tuxum idle float, aura breathing, tap feedback va yoriq/core effektlari.
- Missiyalar sahifasi aniq tartibga keltirildi: bugungi vazifalar → yutuqlar → mavsumiy preview → kolleksiya.
- Qishki mavsum preview kartasi qo‘shildi.
- Reduced-motion accessibility qo‘shildi.

## O‘zgarmagan
- API endpointlar, DB schema/migrations, GOLD/XP ledger va mukofot qoidalari.
- TAP sanog‘i hozircha klientdagi kunlik ko‘rsatkich; server mukofoti emas.
- Mavsumiy preview hozircha vizual yo‘naltiruvchi karta, faol event yoki real mukofot va'dasi emas.

## Deploydan oldingi tekshiruv
`cd frontend && npm install && npm run build`
Keyin repo rootdan mavjud testlarni bajaring va Telegram/Cloudflare previewda kichik ekranlarni tekshiring.
