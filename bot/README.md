# Telegram bot webhook

Kod: `cloudflare/bot.ts`, manzil: `POST /telegram/webhook`. `/start` va `/help` ga o‘yinni ochish tugmasi bilan javob beradi. Javob tili foydalanuvchining Telegram tilidan olinadi (10 til, aks holda English).

1. `wrangler.jsonc` da `MINI_APP_URL` ni to‘ldiring.
2. `wrangler secret put TELEGRAM_WEBHOOK_SECRET` (uzun tasodifiy satr: A-Z, a-z, 0-9, _, -).
3. `wrangler deploy`.
4. Webhook’ni ulang (qiymatlarni o‘zingiznikiga almashtiring, tokenni hech qayerga yozib qo‘ymang):

```sh
curl "https://api.telegram.org/bot$TELEGRAM_BOT_TOKEN/setWebhook" \
  -d "url=https://SIZNING-WORKER.workers.dev/telegram/webhook" \
  -d "secret_token=$TELEGRAM_WEBHOOK_SECRET" \
  -d 'allowed_updates=["message"]'
```

Haqiqiy bot bilan hali sinalmagan.
