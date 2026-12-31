import { relayReply } from './support.ts';
// Telegram bot webhook: answers /start and /help with a button that opens the Mini App.
// It replies in the webhook response and writes nothing, so Telegram retries are harmless.
export type Card = { username: string; gold: number; xp: number; level: number; rank: string; referrals: number; invited: number; eggOpened: boolean };
export type BotEnv = {
  TELEGRAM_WEBHOOK_SECRET?: string; MINI_APP_URL?: string; TELEGRAM_BOT_TOKEN?: string;
  remind?: (id: number, on: boolean | null, lang: string) => Promise<void>;
  inviteLink?: (userId: number) => Promise<string | null>;
  register?: (user: { id: number; first_name: string; username?: string }, startParam: string) => Promise<void>;
  /** Read-only game data for chat replies; null when the player has not opened the game yet. */
  stats?: (id: number) => Promise<Card | null>;
  top?: (id: number) => Promise<{ position: number; name: string; score: number; me: boolean }[]>;
};

type Cmd = 'play' | 'profile' | 'daily' | 'top' | 'invite' | 'league' | 'rules' | 'help';
const CMDS: Cmd[] = ['play', 'profile', 'daily', 'top', 'invite', 'league', 'rules', 'help'];
const PACK = {
  en: {
    keys: ['Play', 'Profile', 'Daily egg', 'Top', 'Invite', 'League', 'Rules', 'Help'],
    play: 'The arena is waiting, champion!', none: 'Open the game once and your hero card will appear here.',
    ready: 'Today’s egg is waiting for you!', done: 'Today’s egg is open. A new one arrives at 00:00 UTC.',
    top: 'TOP OF THE WEEK', empty: 'No one yet. Be the first!', invite: 'Invite friends: 15,000–30,000 coins per active friend (by friend count), plus 5% of their earnings.', noLink: 'The invite link is not set up yet.',
    league: 'LEAGUES (by total coins)\n0 · 250,000 · 1.5M · 7.5M · 30M · 150M', rules: 'GOLDEN EGG — RULES\n\nCoins are the main currency. GOLD is for tasks and XP for your level. All virtual: they cannot be cashed out.\n\nMain game: every tap gives coins. Every 40th tap x10, every 500th a chest. Dark fire: 3 a day, x5 for 100 taps. Daily bonus starts at 500 coins and rises with the streak, up to 3,500.\n\nLeagues by total coins earned: Bronze 0, Silver 250,000, Gold 1.5M, Platinum 7.5M, Olmos 30M, Dark Dragon 150M.\n\nCountry war: weekly. The winning country pays +50,000 to each player who earned at least 1,000 coins.\n\nFriends: an active friend has 1,000 taps and 2 days. Per friend: 15,000 (0–50), 20,000 (51–100), 25,000 (101–200), 30,000 (200+). You also get 5% of your friend’s earnings.\n\nTasks: channel and group subscriptions, first egg, friend invites, country and clan.\n\nAirdrop: only a readiness indicator for now. No reward, token price or listing is promised.',
    help: 'Choose a button or type /profile, /daily, /top, /invite, /league, /rules.', level: 'Level', friends: 'Friends', share: 'Share with friends', remindCmd: 'Daily reminder on', stopCmd: 'Reminder off', remindOn: 'I will remind you once a day about your egg. Turn off: /stop', remindOff: 'Reminders are off. Turn on: /remind', retry: 'Something went wrong. Please try again.', joined: 'Joined', paid: 'Confirmed', you: 'Your league', daily10: 'Paid for up to 10 new friends a day.',
    chat: ['The golden egg is glowing…', 'The dragon boss is stirring!', 'A comet just flew by!'],
  },
  uz: {
    keys: ['O‘ynash', 'Profil', 'Kunlik tuxum', 'Reyting', 'Taklif', 'Liga', 'Qoidalar', 'Yordam'],
    play: 'Maydon sizni kutmoqda, chempion!', none: 'O‘yinni bir marta oching — qahramon kartangiz shu yerda paydo bo‘ladi.',
    ready: 'Bugungi tuxum sizni kutyapti!', done: 'Bugungi tuxum ochilgan. Yangisi 00:00 UTC da (Toshkent vaqti bilan 05:00).',
    top: 'HAFTA PESHQADAMLARI', empty: 'Hali hech kim yo‘q. Birinchi bo‘ling!', invite: 'Do‘st taklif qiling: faol do‘st uchun 15 000–30 000 tanga (do‘stlar soniga qarab) va do‘stingiz topgan tanganing 5% i.', noLink: 'Taklif havolasi hali sozlanmagan.',
    league: 'LIGALAR (jami tanga bo‘yicha)\n0 · 250 000 · 1 500 000 · 7 500 000 · 30 000 000 · 150 000 000', rules: 'GOLDEN EGG — QOIDALAR\n\nTanga — asosiy valyuta. GOLD — vazifa mukofotlari, XP — daraja. Hammasi virtual, pulga almashtirilmaydi.\n\nAsosiy o‘yin: har bir tap tanga beradi. Har 40-tap 10 barobar, har 500-tap sandiq. Qora olov: kuniga 3 marta, 100 tap davomida 5 barobar. Kunlik bonus 500 tangadan boshlanadi, ketma-ket kunlar bilan 3 500 gacha oshadi.\n\nLigalar jami yig‘ilgan tanga bo‘yicha: Bronza 0, Kumush 250 000, Oltin 1 500 000, Platina 7 500 000, Olmos 30 000 000, Qora ajdar 150 000 000.\n\nDavlatlar jangi: haftalik. G‘olib davlatda kamida 1 000 tanga yig‘gan har bir o‘yinchiga +50 000 tanga.\n\nDo‘stlar: faol do‘st — 1 000 tap va 2 kun. Har bir do‘st uchun: 0–50 ta — 15 000, 51–100 — 20 000, 101–200 — 25 000, 200+ — 30 000 tanga. Ustiga do‘stingiz topgan tanganing 5% i sizga.\n\nVazifalar: kanal va guruhga obuna, birinchi tuxum, do‘st taklifi, davlat va klan.\n\nAirdrop: hozircha faqat tayyorlik ko‘rsatkichi. Mukofot, token narxi va listing va’da qilinmaydi.',
    help: 'Tugmani tanlang yoki yozing: /profile, /daily, /top, /invite, /league, /rules.', level: 'Daraja', friends: 'Do‘stlar', share: 'Do‘stlarga ulashish', remindCmd: 'Kunlik eslatmani yoqish', stopCmd: 'Eslatmani o‘chirish', remindOn: 'Har kuni bir marta tuxum haqida eslataman. O‘chirish: /stop', remindOff: 'Eslatma o‘chirildi. Yoqish: /remind', retry: 'Xatolik yuz berdi. Qayta urinib ko‘ring.', joined: 'Qo‘shilgan', paid: 'Tasdiqlangan', you: 'Sizning ligangiz', daily10: 'Kuniga ko‘pi bilan 10 ta yangi do‘st uchun to‘lanadi.',
    chat: ['Oltin tuxum porlayapti…', 'Ajdar boss uyg‘onmoqda!', 'Hozirgina kometa uchib o‘tdi!'],
  },
  ru: {
    keys: ['Играть', 'Профиль', 'Яйцо дня', 'Топ', 'Пригласить', 'Лига', 'Правила', 'Помощь'],
    play: 'Арена ждёт тебя, чемпион!', none: 'Открой игру один раз — и здесь появится карта героя.',
    ready: 'Сегодняшнее яйцо ждёт!', done: 'Яйцо уже открыто. Новое в 00:00 UTC.',
    top: 'ТОП НЕДЕЛИ', empty: 'Пока никого. Будь первым!', invite: 'Приглашайте друзей: 15 000–30 000 монет за каждого активного друга (по числу друзей) и 5% их заработка.', noLink: 'Ссылка приглашения ещё не настроена.',
    league: 'ЛИГИ (по сумме монет)\n0 · 250 000 · 1,5 млн · 7,5 млн · 30 млн · 150 млн', rules: 'GOLDEN EGG — ПРАВИЛА\n\nМонеты — основная валюта. GOLD — за задания, XP — за уровень. Всё виртуальное, на деньги не обменивается.\n\nОсновная игра: каждый тап даёт монеты. Каждый 40-й тап x10, каждый 500-й — сундук. Тёмный огонь: 3 раза в день, x5 на 100 тапов. Ежедневный бонус от 500 монет, растёт со серией до 3 500.\n\nЛиги по сумме заработанных монет: Бронза 0, Серебро 250 000, Золото 1,5 млн, Платина 7,5 млн, Олмос 30 млн, Тёмный дракон 150 млн.\n\nВойна стран: еженедельно. Страна-победитель платит +50 000 каждому игроку, заработавшему не менее 1 000 монет.\n\nДрузья: активный друг — 1 000 тапов и 2 дня. За друга: 15 000 (0–50), 20 000 (51–100), 25 000 (101–200), 30 000 (200+). Плюс 5% заработка друга.\n\nЗадания: подписка на канал и группу, первое яйцо, приглашения, страна и клан.\n\nAirdrop: пока только показатель готовности. Награда, цена токена и листинг не обещаются.',
    help: 'Выбери кнопку или напиши /profile, /daily, /top, /invite, /league, /rules.', level: 'Уровень', friends: 'Друзья', share: 'Поделиться с друзьями', remindCmd: 'Включить напоминания', stopCmd: 'Отключить напоминания', remindOn: 'Буду напоминать о яйце раз в день. Отключить: /stop', remindOff: 'Напоминания отключены. Включить: /remind', retry: 'Произошла ошибка. Попробуйте ещё раз.', joined: 'Присоединились', paid: 'Подтверждены', you: 'Твоя лига', daily10: 'Оплата не более чем за 10 новых друзей в день.',
    chat: ['Золотое яйцо сияет…', 'Дракон-босс просыпается!', 'Только что пролетела комета!'],
  },
};
/** Used by /setup for Telegram's command menu. */
export const commandList = (lang: keyof typeof PACK) => [
  ...CMDS.map((command, i) => ({ command: command as string, description: PACK[lang].keys[i] })),
  { command: 'remind', description: PACK[lang].remindCmd },
  { command: 'stop', description: PACK[lang].stopCmd },
];

const reply = (body?: unknown, status = 200) => new Response(body ? JSON.stringify(body) : null, {
  status, headers: body ? { 'content-type': 'application/json' } : {},
});

function sameSecret(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

// [sozlanmagan, tugma, xush kelibsiz] — foydalanuvchining Telegram tili bo‘yicha.
const TEXTS = {
  en: ['The game is not set up yet. Please try again later.', 'Open the game', 'Welcome to GOLDEN EGG! Open a free egg every day. GOLD and XP are virtual game units.'],
  ru: ['Игра ещё не настроена. Попробуйте позже.', 'Открыть игру', 'Добро пожаловать в GOLDEN EGG! Открывайте бесплатное яйцо каждый день. GOLD и XP — виртуальные игровые единицы.'],
  uz: ['O‘yin hali sozlanmagan. Keyinroq urinib ko‘ring.', 'O‘yinni ochish', 'GOLDEN EGG’ga xush kelibsiz! Har kuni bepul tuxum oching. GOLD va XP — virtual o‘yin birliklari.'],
  es: ['El juego aún no está configurado. Inténtalo más tarde.', 'Abrir el juego', '¡Bienvenido a GOLDEN EGG! Abre un huevo gratis cada día. GOLD y XP son unidades virtuales del juego.'],
  fa: ['بازی هنوز تنظیم نشده است. بعداً دوباره امتحان کنید.', 'باز کردن بازی', 'به GOLDEN EGG خوش آمدید! هر روز یک تخم رایگان باز کنید. GOLD و XP واحدهای مجازی بازی هستند.'],
  ar: ['اللعبة غير مهيأة بعد. حاول لاحقًا.', 'افتح اللعبة', 'مرحبًا بك في GOLDEN EGG! افتح بيضة مجانية كل يوم. GOLD و XP وحدات لعب افتراضية.'],
  id: ['Game belum diatur. Coba lagi nanti.', 'Buka game', 'Selamat datang di GOLDEN EGG! Buka satu telur gratis setiap hari. GOLD dan XP adalah satuan virtual dalam game.'],
  pt: ['O jogo ainda não foi configurado. Tente mais tarde.', 'Abrir o jogo', 'Boas-vindas ao GOLDEN EGG! Abra um ovo grátis todos os dias. GOLD e XP são unidades virtuais do jogo.'],
  tr: ['Oyun henüz ayarlanmadı. Daha sonra tekrar dene.', 'Oyunu aç', 'GOLDEN EGG’e hoş geldin! Her gün ücretsiz bir yumurta aç. GOLD ve XP sanal oyun birimleridir.'],
  vi: ['Trò chơi chưa được thiết lập. Vui lòng thử lại sau.', 'Mở trò chơi', 'Chào mừng đến với GOLDEN EGG! Mỗi ngày mở một quả trứng miễn phí. GOLD và XP là đơn vị ảo trong trò chơi.'],
} as const;

/** Telegram "pt-br" kabi kod yuboradi; ro‘yxatda bo‘lmasa English. */
function textsFor(code: unknown) {
  const lang = typeof code === 'string' ? code.slice(0, 2).toLowerCase() : '';
  return Object.hasOwn(TEXTS, lang) ? TEXTS[lang as keyof typeof TEXTS] : TEXTS.en;
}

// The /start card: title, what to do, and where the buttons are.
const WELCOME = {
  uz: ['xush kelibsiz!', 'Har kuni bepul tuxum oching', 'Tanga yig‘ib, davlatingizni birinchi o‘ringa olib chiqing', 'Do‘stlaringizni taklif qiling va reytingda ko‘tariling', 'O‘yinni boshlash uchun tugmani bosing.', 'Buyruqlar pastdagi tugmalarda.'],
  ru: ['добро пожаловать!', 'Открывайте бесплатное яйцо каждый день', 'Копите монеты и выведите свою страну на первое место', 'Приглашайте друзей и поднимайтесь в рейтинге', 'Нажмите кнопку, чтобы начать игру.', 'Команды на кнопках внизу.'],
  en: ['welcome!', 'Open a free egg every day', 'Earn coins and take your country to first place', 'Invite friends and climb the ranking', 'Tap the button to start playing.', 'Commands are on the buttons below.'],
};
const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export async function botWebhook(request: Request, env: BotEnv): Promise<Response> {
  // Fail closed: without a configured secret nobody can use the endpoint.
  const secret = env.TELEGRAM_WEBHOOK_SECRET;
  if (!secret || !sameSecret(request.headers.get('x-telegram-bot-api-secret-token') ?? '', secret)) return reply(undefined, 401);

  const update = await request.json().catch(() => null) as { message?: { text?: unknown; chat?: { id?: unknown; type?: unknown }; from?: { id?: unknown; language_code?: unknown; first_name?: unknown; username?: unknown } } } | null;
  const message = update?.message;
  if (message?.chat?.type !== 'private' || typeof message.chat.id !== 'number' || typeof message.text !== 'string') return reply();

  const relayed = await relayReply(env.TELEGRAM_BOT_TOKEN, message);
  if (relayed) return reply({ method: 'sendMessage', chat_id: message.chat.id, text: relayed });

  const match = /^\/(\w+)(?:@\w+)?(?:\s+([\s\S]*?))?\s*$/.exec(message.text.trim());
  const code = String(message.from?.language_code ?? '').slice(0, 2).toLowerCase();
  const p = PACK[code === 'uz' || code === 'ru' ? code : 'en'];
  // A keyboard button sends its label; a command sends /name.
  const byLabel = Object.values(PACK).flatMap(x => x.keys.map((label, i) => [label, CMDS[i]] as const)).find(([label]) => label === String(message.text ?? '').replace(/^\p{Extended_Pictographic}\uFE0F?\s*/u, ''))?.[1];
  // Commands are case-insensitive and a few familiar names work too.
  const typed = match?.[1]?.toLowerCase();
  const alias: Record<string, Cmd> = { ref: 'invite', referral: 'invite', balance: 'profile', egg: 'daily', leaderboard: 'top' };
  const cmd = byLabel ?? (typed && Object.hasOwn(alias, typed) ? alias[typed] : typed);

  const send = (text: string, extra: object = {}) => reply({ method: 'sendMessage', chat_id: message.chat!.id, text, ...extra });
  const [notReady, text] = textsFor(message.from?.language_code);
  if (!env.MINI_APP_URL) return send(notReady);

  // Keep a referral code from /start so the Mini App receives it as a signed start_param.
  const ref = cmd === 'start' && /^ref_\d{1,15}(_d\d{1,9})?$/.test(match?.[2] ?? '') ? match![2] : null;
  // Bind the inviter now: a web_app button cannot pass the code to the server in signed data.
  const from = message.from;
  if (ref && typeof from?.id === 'number' && typeof from.first_name === 'string') {
    await env.register?.({ id: from.id, first_name: from.first_name, username: typeof from.username === 'string' ? from.username : undefined }, ref).catch(e => console.error(e));
  }
  const lang = code === 'uz' || code === 'ru' ? code : 'en';
  if (cmd === 'start' || cmd === 'remind' || cmd === 'stop') {
    const sender = typeof from?.id === 'number' ? from.id : message.chat.id;
    const choice = cmd === 'start' ? null : cmd === 'remind';
    try { await env.remind?.(sender, choice, lang); }
    catch (e) { console.error(e); if (cmd !== 'start') return send(p.retry); }
    if (cmd === 'remind') return send(p.remindOn);
    if (cmd === 'stop') return send(p.remindOff);
  }
  const url = ref ? `${env.MINI_APP_URL}?startapp=${ref}` : env.MINI_APP_URL;
  // A t.me link opens the Mini App by itself; a plain https address needs a web_app button,
  // otherwise it opens in a browser without initData and nobody can sign in.
  const button = url.startsWith('https://t.me/') ? { text, url } : { text, web_app: { url } };
  const open = { reply_markup: { inline_keyboard: [[button]] } };
  if (cmd === 'play') return send(p.play, open);

  const k = p.keys;
  const menu = { reply_markup: { keyboard: [[k[0]], [k[1], k[2]], [k[3], k[4]], [k[5], k[6], k[7]]].map(row => row.map(t => ({ text: t }))), resize_keyboard: true } };
  const say = (body: string) => send(body, menu);
  if (cmd === 'start') {
    const [hi, a, b2, c, go, below] = WELCOME[lang];
    const name = typeof from?.first_name === 'string' ? `${escape(from.first_name)}, ` : '';
    const card = `<b>GOLDEN EGG</b>\n${name}${hi}\n\n▸ ${a}\n▸ ${b2}\n▸ ${c}\n\n<b>${go}</b>`;
    // One webhook reply carries one message, and one message carries one keyboard type:
    // the card with the Mini App button goes first through the API, the command buttons follow.
    const sent = env.TELEGRAM_BOT_TOKEN && await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ chat_id: message.chat.id, text: card, parse_mode: 'HTML', ...open }),
    }).then(r => r.ok, () => false);
    return sent ? say(below) : send(card, { parse_mode: 'HTML', ...open });
  }
  if (cmd === 'rules') return say(p.rules);
  if (cmd === 'help' || cmd === 'menu') return say(p.help);

  const userId = typeof message.from?.id === 'number' ? message.from.id : message.chat.id;
  if (cmd === 'league') {
    const c = await env.stats?.(userId).catch(() => null);
    const icon = c && ['\u{1F949}', '\u{1F948}', '\u{1F947}', '\u{1F48E}', '\u{1F451}'][[0, 500, 1500, 4000, 10000].filter(min => c.xp >= min).length - 1];
    return say(c ? `${p.league}\n\n${p.you}: ${icon} (${c.xp} XP)` : p.league);
  }
  try {
    if (cmd === 'profile' || cmd === 'daily') {
      const c = await env.stats?.(userId);
      if (!c) return send(p.none, open);
      if (cmd === 'daily') return c.eggOpened ? say(p.done) : send(p.ready, open);
      const filled = Math.floor((c.xp % 100) / 10);
      return say(`${c.username}\n${p.level} ${c.level} · ${c.rank}\n${'▰'.repeat(filled)}${'▱'.repeat(10 - filled)}\n${c.gold} GOLD\n${c.xp} XP\n${p.friends}: ${c.referrals}`);
    }
    if (cmd === 'top') {
      const all = await env.top?.(userId) ?? [];
      // The player's own place stays visible even below the top ten.
      const rows = all.filter((r, i) => i < 10 || r.me);
      return say(`${p.top}\n\n${rows.map(r => `${['1.', '2.', '3.'][r.position - 1] ?? `${r.position}.`} ${r.name} — ${r.score} XP${r.me ? ' ◀' : ''}`).join('\n') || p.empty}`);
    }
  } catch { return say(p.help); }
  if (cmd === 'invite') {
    // The server credits a referral only if the inviter already has an account.
    const c = await env.stats?.(userId).catch(() => null);
    if (!c) return send(p.none, open);
    const link = await env.inviteLink?.(userId).catch(() => null);
    if (!link) return say(`${p.invite}\n\n${p.noLink}`);
    const share = `https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent('🥚🔥 GOLDEN EGG ⚔️👑')}`;
    return send(`${p.invite}\n${p.daily10}\n\n${p.joined}: ${c.invited}\n${p.paid}: ${c.referrals}\n\n${link}`,
      { reply_markup: { inline_keyboard: [[{ text: p.share, url: share }]] } });
  }
  return say(`${p.chat[Math.floor(Math.random() * p.chat.length)]}\n${p.help}`);
}
