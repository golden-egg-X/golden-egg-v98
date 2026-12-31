# Prototiplar (ilovaga ulanmagan)

Bu papkadagi fayllar V35–V44 versiyalarida yozilgan vizual va mini-o'yin g'oyalari. Ular **ilova build'iga kirmaydi** va o'yinchiga ko'rinmaydi. Ular `frontend/src` dan tashqarida saqlanadi, shuning uchun TypeScript tekshiruvi va build ularni o'z ichiga olmaydi.

| Fayl | Nima |
|---|---|
| `Hub.tsx` | O'yin markazi ekrani (6 bo'lim) |
| `Arcade.tsx` | Vizual qatlam: boss, kometa, g'ildirak, sandiq |
| `Mine.tsx` | "Qora kon": passiv daromad va ushlash o'yini (mahalliy valyuta) |
| `Meteor.tsx` | "Meteor ushlash" mashqi (mahalliy) |
| `RiftRun.tsx` | "Rift Run" xotira mashqi (mahalliy) |
| `Cosmic.tsx` | Kosmik to'plam (`Meteor.tsx` dagi `MeteorCatch` ning nusxasi bor) |
| `Wow.tsx` | Vizual effektlar: uchqunlar, konfetti, mahalliy missiyalar |
| `touch.ts` | Barmoq tegishini tez qabul qiluvchi yordamchi |

Qoidalar: bu prototiplarda GOLD va XP mukofoti yo'q. Ulanadigan bo'lsa, mukofot faqat serverdan berilishi kerak.

Ishga tushirish: fayl `frontend/src` ga qaytarilganda importlar avvalgi joyiga moslanadi (`../frontend/src/i18n` → `./i18n`, `../frontend/src/Overlay` → `./Overlay`). Ulashdan oldin `tests/browser/e2e-mocked.js` va `npm test` ni qayta ishga tushiring.
