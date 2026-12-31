// Browser smoke test with a mocked /api. Needs Playwright and a Chromium binary.
// Build first (cd frontend && npm run build), then:
//   SITE_DIR=../../frontend/dist CHROME_PATH=/path/to/chrome node tests/browser/e2e-mocked.js
// Set PLAYWRIGHT_MODULE if Playwright is installed outside this project.
// Checks: taps are counted, the egg opens and the reveal closes, an upgrade is bought,
// the daily bonus is claimed, every tab renders, and a mini-game opens from the keyboard.
import { createRequire } from 'node:module'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

// The root package is ESM ("type": "module"), so Playwright is loaded through createRequire.
const require = createRequire(import.meta.url)
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright')
const here = path.dirname(fileURLToPath(import.meta.url))
const SITE = process.env.SITE_DIR || path.resolve(here, '../../frontend/dist')
const MIME = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.png': 'image/png' }
const SCREEN_ERROR = 'ko‘rsatib bo‘lmadi'
const TODAY = new Date().toISOString().slice(0, 10)
const UP_COST = { tap: 200 } // matches COSTS.tap at level 0 in frontend/src/economy.ts

// Replies shaped like the Worker's real answers (see the frontend's types).
const profile = { username: 'Tester', gold: 0, xp: 0, level: 1, rank: 'Bronze', invited: 0, referrals: 0, hidden: false, eggOpened: false, referralLink: 'https://t.me/bot?start=ref1' }
const league = { league: 0, own: 0, mine: 0, position: null, contact: null, rows: [], countries: [], champion: null, ownName: null, invite: null, countryLink: null, country: null, me: { taps: 0, days: 0 }, crew: { joined: 0, active: 0, loyal: 0 } }
const routes = {
  '/api/me': profile,
  '/api/eggs': [],
  '/api/echo': { found: false, lore: null },
  '/api/tasks': [],
  '/api/achievements': [],
  '/api/campaigns': [],
  '/api/clan': { clan: null },
  '/api/governance/proposals': { proposals: [] },
  '/api/referrals/funnel': { shares: 0, registered: 0, verified: 0, active: 0, criteria: { verified: 'a', active: 'b' } },
  '/api/leaderboard': [],
  '/api/clan/leaderboard': [],
  '/api/coins/war': [],
  '/api/coins/send': { me: 1, coins: 0, days: 0, log: [] },
  '/api/coins/chest': { member: false, clan: 0, own: 0, opened: [] },
  '/api/coins/game': { total: 100, level: 1, left: 4, reward: 10, rank: 3, up: false },
}

const errors = []
const failures = []
const check = (ok, label) => { console.log(`${ok ? 'PASS' : 'FAIL'} ${label}`); if (!ok) failures.push(label) }

// One browser session with its own server-side state, so checks do not leak into each other.
async function openApp(browser, { slowCoinsMs = 0, startCoins = 0 } = {}) {
  const state = { failTasks: false, coins: startCoins, taps: 0, day: '', streak: 0, up: { tap: 0, tank: 0, nest: 0, mine: 0, obsidian: 0, forge: 0, vault: 0, dragon: 0 }, clan: null, tasks: [{ id: 'daily_login', title: 'Kunlik kirish', gold: 10, xp: 5, done: false }] }
  const view = applied => ({ coins: state.coins, total: state.coins, taps: state.taps, energy: 500, at: Date.now(), day: state.day, streak: state.streak, days: state.streak, up: { ...state.up }, applied })
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
  await ctx.addInitScript(() => localStorage.setItem('golden-egg-lang', 'uz'))
  await ctx.route('**/*', async route => {
    const url = new URL(route.request().url())
    if (url.hostname !== 'app.test') return route.fulfill({ status: 204, body: '' })
    if (url.pathname.startsWith('/api/')) {
      if (url.pathname === '/api/coins') {
        if (route.request().method() !== 'POST') return route.fulfill({ json: view(0) })
        const body = JSON.parse(route.request().postData() || '{}')
        if (slowCoinsMs) await new Promise(done => setTimeout(done, slowCoinsMs))
        if (body.taps) { state.taps += body.taps; state.coins += body.taps }
        if (body.action === 'daily' && state.day !== TODAY) { state.day = TODAY; state.streak += 1; state.coins += 500 }
        else if (UP_COST[body.action] && state.coins >= UP_COST[body.action]) { state.coins -= UP_COST[body.action]; state.up[body.action] += 1 }
        return route.fulfill({ json: view(body.taps || 0) })
      }
      if (url.pathname === '/api/game/open-egg') return route.fulfill({ json: { reward: { gold: 10, xp: 5 }, profile: { ...profile, eggOpened: true, gold: 10, xp: 5 } } })
      if (url.pathname.startsWith('/api/coins/league')) return route.fulfill({ json: league })
      if (url.pathname.startsWith('/api/admin/')) return route.fulfill({ status: 403, json: { detail: 'forbidden' } })
      if (url.pathname === '/api/coins/send' && route.request().method() === 'POST') {
        const body = JSON.parse(route.request().postData() || '{}')
        if (body.to === undefined) return route.fulfill({ json: { me: 1, coins: state.coins, days: 5, log: [] } })
        if (body.amount === undefined) return route.fulfill({ json: { name: 'Friend' } })
        if (body.amount > state.coins) return route.fulfill({ json: { error: 'funds' } })
        state.coins -= body.amount
        return route.fulfill({ json: { me: 1, coins: state.coins, days: 5, log: [{ n: -body.amount, id: body.to, name: 'Friend', at: Date.now() }] } })
      }
      if (url.pathname === '/api/tasks') return state.failTasks ? route.fulfill({ status: 500, json: { detail: 'Server vaqtincha ishlamayapti.' } }) : route.fulfill({ json: state.tasks })
      if (url.pathname === '/api/tasks/claim') { state.tasks.forEach(task => { task.done = true }); return route.fulfill({ json: { ok: true } }) }
      if (url.pathname === '/api/clan') return route.fulfill({ json: { clan: state.clan } })
      if (url.pathname === '/api/clan/create' && route.request().method() === 'POST') {
        const name = JSON.parse(route.request().postData() || '{}').name
        state.clan = { name, role: 'owner', max_members: 20, member_count: 1, mission: { progress: 0, target: 10 }, invite_code: 'ABCD1234', members: [{ ref: 1, role: 'owner', joined_at: new Date().toISOString(), name: 'Tester', is_you: true }] }
        return route.fulfill({ json: { clan: state.clan } })
      }
      if (url.pathname === '/api/clan/audit') return route.fulfill({ json: { events: [] } })
      if (url.pathname in routes) return route.fulfill({ json: routes[url.pathname] })
      return route.fulfill({ status: 404, json: { detail: 'not mocked' } })
    }
    const file = url.pathname === '/' ? '/index.html' : url.pathname
    const p = path.join(SITE, file)
    if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) return route.fulfill({ status: 404, body: 'nf' })
    return route.fulfill({ body: fs.readFileSync(p), contentType: MIME[path.extname(p)] || 'application/octet-stream' })
  })
  const page = await ctx.newPage()
  page.on('pageerror', e => errors.push(`pageerror: ${e.message}`))
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(`console: ${m.text().slice(0, 160)}`) })
  await page.goto('http://app.test/', { waitUntil: 'domcontentloaded' })
  await page.waitForSelector('.dk-egg', { timeout: 15000 })
  return { ctx, page, state }
}

async function main() {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--no-sandbox'] })
  try {
    // 0. Before the first server reply a tap says the game is loading, instead of doing nothing.
    {
      const slow = await openApp(browser, { slowCoinsMs: 2500 })
      const egg = await slow.page.locator('.dk-egg').boundingBox()
      await slow.page.touchscreen.tap(egg.x + egg.width / 2, egg.y + egg.height / 2)
      await slow.page.waitForTimeout(200)
      const hint = await slow.page.textContent('.dk-up')
      check(hint === 'Yuklanmoqda...', `tap before the first reply shows a loading hint (shows "${hint}")`)
      await slow.ctx.close()
    }

    // 1. Taps are counted on the home screen.
    const { ctx, page } = await openApp(browser)
    await page.waitForTimeout(800)
    const box = await page.locator('.dk-egg').boundingBox()
    for (let i = 0; i < 60; i++) await page.touchscreen.tap(box.x + box.width / 2 + (i % 5) - 2, box.y + box.height / 2)
    await page.waitForTimeout(1200)
    const coins = Number((await page.textContent('.dk-coins')).replace(/[^\d]/g, ''))
    check(coins === 60, `home: 60 taps raise the coin count to 60 (shows ${coins})`)

    // 2. Every tab opens without a screen error.
    for (const label of ['Reyting', 'Profil', 'O‘yinlar', 'Do‘stlar', 'Vazifalar', 'Asosiy']) {
      await page.locator('.bottom-nav button', { hasText: label }).first().click()
      await page.waitForTimeout(600)
      const broken = await page.locator('.notice.error', { hasText: SCREEN_ERROR }).count()
      check(broken === 0, `tab ${label} renders`)
    }

    // 3. A game opens from the keyboard and its close button is localized.
    await page.locator('.bottom-nav button', { hasText: 'O‘yinlar' }).click()
    await page.waitForSelector('.soon-card')
    await page.locator('.soon-card').first().focus()
    await page.keyboard.press('Enter')
    await page.waitForSelector('canvas', { timeout: 5000 })
    check((await page.locator('button[aria-label="Yopish"]').count()) === 1, 'game close button is localized to Uzbek')
    await page.locator('button[aria-label="Yopish"]').click()
    await page.waitForTimeout(300)
    check((await page.locator('canvas').count()) === 0, 'game closes')

    // 3b. The hub starts at 0/20 tries; a game that runs out shows its result card.
    const summary = await page.locator('.gh-summary b').first().innerText()
    check(summary === '0/20', `hub summary starts at 0/20 tries (shows ${summary})`)
    await page.locator('.gh-card').nth(2).click()
    await page.getByRole('button', { name: 'Boshlash' }).click()
    await page.waitForSelector('.gm-final', { timeout: 15000 }).then(() => check(true, 'a game that runs out shows its result card'), () => check(false, 'a game that runs out shows its result card'))
    await page.locator('button[aria-label="Yopish"]').click()
    await page.waitForTimeout(300)
    await page.locator('.bottom-nav button', { hasText: 'Asosiy' }).click()
    await page.waitForTimeout(300)

    // 4. Daily bonus: claiming shows the streak.
    await page.locator('.dk-row button', { hasText: 'Kunlik bonus' }).click()
    await page.waitForSelector('.dk-row button:has-text("Seriya: 1")', { timeout: 5000 }).then(() => check(true, 'daily bonus is claimed and shows the streak'), () => check(false, 'daily bonus is claimed and shows the streak'))

    // 5. Upgrade: buying the tap upgrade moves it to level 2.
    await page.locator('.dk-row button', { hasText: 'Kuchaytirish' }).click()
    await page.locator('.dk-sheet button', { hasText: 'Tap kuchi' }).click()
    await page.waitForSelector('.dk-sheet:has-text("Daraja 2")', { timeout: 5000 }).then(() => check(true, 'tap upgrade is bought (level 2)'), () => check(false, 'tap upgrade is bought (level 2)'))
    await page.locator('.dk-sheet button', { hasText: 'Oynani yopish' }).click()
    await ctx.close()

    // 6. Egg opening: the reveal shows the reward and closes, and the day's egg is marked opened.
    const egg = await openApp(browser)
    await egg.page.locator('.primary-btn', { hasText: 'BUGUNGI TUXUMNI OCHISH' }).click()
    const reveal = egg.page.getByRole('button', { name: 'Davom etish' })
    await reveal.waitFor({ state: 'visible', timeout: 8000 }).then(() => check(true, 'egg opening shows the reveal'), () => check(false, 'egg opening shows the reveal'))
    await reveal.click()
    await egg.page.waitForTimeout(400)
    check((await egg.page.locator('.primary-btn', { hasText: 'BUGUNGI TUXUMNI OCHISH' }).count()) === 0, 'opened egg is not offered again today')
    await egg.ctx.close()
    // 10. Coin transfer: an amount goes to another player and the balance goes down.
    const pay = await openApp(browser, { startCoins: 5000 })
    await pay.page.locator('.bottom-nav button', { hasText: 'Profil' }).click()
    await pay.page.locator('summary', { hasText: 'Tanga o‘tkazish' }).click() // the transfer form sits in a closed fold
    await pay.page.locator('input[placeholder="Qabul qiluvchi ID"]').fill('42')
    await pay.page.locator('button.primary-btn', { hasText: 'Tekshirish' }).click()
    await pay.page.locator('input[placeholder="Miqdor"]').waitFor({ timeout: 5000 })
    await pay.page.locator('input[placeholder="Miqdor"]').fill('9999') // more than the 5,000 balance
    const overdrawn = await pay.page.locator('button.primary-btn', { hasText: 'Yuborish' }).isDisabled()
    check(overdrawn, 'sending more than the balance is blocked before the request')
    await pay.page.locator('input[placeholder="Miqdor"]').fill('1000')
    await pay.page.locator('button.primary-btn', { hasText: 'Yuborish' }).click()
    await pay.page.waitForSelector('.ge-feature-muted:has-text("4,000")', { timeout: 5000 }).then(() => check(true, 'coin transfer lowers the balance'), () => check(false, 'coin transfer lowers the balance'))
    await pay.ctx.close()

    // 9. Server failure: the screen shows an error with a retry button, and retry works once the server is back.
    const flaky = await openApp(browser)
    flaky.state.failTasks = true
    await flaky.page.locator('.bottom-nav button', { hasText: 'Vazifalar' }).click()
    await flaky.page.waitForSelector('.notice.error button', { timeout: 5000 }).then(() => check(true, 'a failed request shows an error with a retry button'), () => check(false, 'a failed request shows an error with a retry button'))
    flaky.state.failTasks = false
    await flaky.page.locator('.notice.error button', { hasText: 'Qayta urinish' }).click()
    await flaky.page.waitForSelector('.task-row', { timeout: 5000 }).then(() => check(true, 'retry loads the tasks after the server recovers'), () => check(false, 'retry loads the tasks after the server recovers'))
    await flaky.ctx.close()

    // 7. Tasks: claiming a task marks it done.
    const tasks = await openApp(browser)
    await tasks.page.locator('.bottom-nav button', { hasText: 'Vazifalar' }).click()
    await tasks.page.waitForSelector('.task-row')
    await tasks.page.locator('.task-row button', { hasText: 'Tekshirish' }).click()
    await tasks.page.waitForSelector('.task-row .done', { timeout: 5000 }).then(() => check(true, 'task claim marks the task done'), () => check(false, 'task claim marks the task done'))
    await tasks.ctx.close()

    // 8. Clan: creating a clan shows its name and invite code.
    const clan = await openApp(browser)
    await clan.page.locator('.bottom-nav button', { hasText: 'Do‘stlar' }).click()
    await clan.page.locator('.segments button', { hasText: 'Klan' }).click()
    await clan.page.locator('input[aria-label="Klan nomi"]').fill('Test')
    await clan.page.locator('button.chip', { hasText: 'Yaratish' }).click()
    await clan.page.waitForSelector('.clan-card:has-text("ABCD1234")', { timeout: 5000 }).then(() => check(true, 'creating a clan shows its invite code'), () => check(false, 'creating a clan shows its invite code'))
    await clan.ctx.close()
  } finally {
    await browser.close()
  }
  if (errors.length) { console.log('Errors:'); errors.slice(0, 20).forEach(e => console.log('  ' + e)); failures.push('console or page errors') }
  console.log(failures.length ? `\n${failures.length} check(s) failed` : '\nall browser checks passed')
  process.exit(failures.length ? 1 : 0)
}

main().catch(e => { console.error('FATAL', e); process.exit(1) })
