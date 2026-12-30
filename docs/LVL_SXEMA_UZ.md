# Daraja (lvl) sxemasi: o'yin ♤ asosida, 1 yillik reja

## Qoidalar
- lvl 1 dan 100 gacha. Daraja faqat o'yin ♤ bilan oshadi (egg balansi va reyting bu yerga ta'sir qilmaydi).
- Kuniga ko'pi bilan 1 daraja (`raiseLevel`, server tomonida).
- L darajadan L+1 ga o'tish narxi: **3000 × (L+1)² − 2000 ♤**.
- Daraja faqat "Maqtaning" (story) imkoniyatini beradi.

## Narx jadvali
| Daraja | Kerak (shu darajaga o'tish) | Jami kerak (shu darajaga yetish) |
|---|---|---|
| 2 | 10 000 | 10 000 |
| 3 | 25 000 | 35 000 |
| 5 | 73 000 | 154 000 |
| 10 | 298 000 | 1 134 000 |
| 20 | 1 198 000 | 8 569 000 |
| 25 | 1 873 000 | 16 524 000 |
| 50 | 7 498 000 | 128 674 000 |
| 75 | 16 873 000 | 430 199 000 |
| 100 | 29 998 000 | 1 014 849 000 |

## O'yin ♤ daromadi (taxmin)
Har bir o'yin kuniga 5 marta, 4 ta o'yin: jami 20 raund. `runReward` formulasi bo'yicha:

| Daraja | Raund | Kunlik ♤ |
|---|---|---|
| Oddiy o'yinchi | 60 s, mahorat 0.3, bonus yo'q | 1 840 |
| Faol o'yinchi | 120 s, mahorat 0.6, bonus 0.3 | 9 040 |
| Eng yaxshi real o'yinchi | 180 s, mahorat 0.8, bonus 0.5 | 19 120 |
| Nazariy maksimum | 600 s, mahorat 1, bonus to'liq | 96 400 |

## Natija: 1 yil ichida qaysi darajaga yetiladi
| O'yinchi | 1 yildan keyin | Daraja 100 uchun vaqt |
|---|---|---|
| Oddiy | 8 | ~1 511 yil |
| Faol | 14 | ~308 yil |
| Eng yaxshi real | 18 | ~145 yil |
| Nazariy maksimum | 32 | ~29 yil |

## Xulosa
- Egri chiziq (3000·L²) darajani har bosqichda qimmatlashtiradi, shuning uchun eng yuqori darajalar faqat juda kam odamga nasib qiladi.
- Eng yaxshi real o'yinchi 1 yilda taxminan 18-darajaga yetadi. Bu 6 oylik airdrop uchun ham, undan keyingi davr uchun ham mos.
- 100-daraja faqat nazariy maksimum sur'atida ham 29 yil talab qiladi. Bu "iloji boricha qiyin" talabiga mos.
- Kunlik 1 daraja cheklovi odatda bog'lanmaydi (kunlik daromad bitta darajaga yetmaydigan darajada). U faqat katta to'plangan ♤ bilan bir kunda bir nechta darajani bir vaqtda ochishni oldini oladi.

## Muvozanat uchun o'zgartirish
Umumiy ko'paytiruvchi (3000) butun egri chiziqni chiziqli o'zgartiradi. Agar 100-darajani ancha qisqartirish kerak bo'lsa, ko'paytiruvchini kamaytirish mumkin. Lekin bu 10 000 va 25 000 kabi boshlang'ich narxlarni ham o'zgartiradi, shuning uchun bu qarorni mahsulot egasi qabul qilishi kerak.
