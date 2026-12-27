# V39 — keyingi AI uchun topshiriq

## Tayyor (PREVIEW, faqat frontend: `frontend/src/Wow.tsx`)
Tap nuqtasida uchqunlar, Fever rejimi (20 combo), 6 ta kunlik missiya, nishon va konfetti.

## Yakunlash tartibi
1. Avval haqiqiy build va Telegram sinovi.
2. Missiyalar serverga: tap’lar to‘plam bo‘lib yuboriladi, server tezlik limiti bilan tekshiradi; claim idempotent (`mission:<id>:<user>:<kun>`). Mukofot miqdorini loyiha egasi tasdiqlaydi.
3. Energiya: limit va tiklanish serverda hisoblanadi.
4. Ligalar (Bronza→Afsona): server XP asosida, o‘tishda to‘liq ekran tantana.
5. Kunlik sirli kombinatsiya (3 belgi): javob faqat serverda.
6. Upgrade kartalari (tap kuchi, energiya): faqat virtual GOLD, narx serverda.
7. Klan boss jangi: a’zolarning tasdiqlangan hissasi boss jonini kamaytiradi.
8. Tovush: standart o‘chiq.

## Qoidalar
Client yuborgan GOLD/XP’ga ishonmang; tasodifiy mukofotni serverda tanlang; Motion Off/Kam va 320px saqlansin.
