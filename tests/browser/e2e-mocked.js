// Browser smoke test with mocked /api. Needs Playwright and a Chromium binary.
// Usage: SITE_DIR=../../frontend/dist CHROME_PATH=/path/to/chrome node tests/browser/e2e-mocked.js
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright')
const fs = require('fs')
const path = require('path')
const SITE = process.env.SITE_DIR || path.resolve(__dirname, '../../frontend/dist')
const MIME = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css' }
const freshProfile = () => ({ username: 'Tester', gold: 0, xp: 0, level: 1, rank: 'Bronze', invited: 0, referrals: 0, hidden: false, eggOpened: false, referralLink: null })
let profile = freshProfile()
const api = {
  '/api/eggs': [{ id: 'bronze', title: 'Bronze', gold: 10, xp: 5, need: '', unlocked: true, items: [{ name: 'Boshlang‘ich', at: 1, owned: false }] }],
  '/api/campaigns': [], '/api/tasks': [], '/api/achievements': [], '/api/clan': { clan: null },
  '/api/referrals/funnel': { shares: 0, registered: 0, verified: 0, active: 0, criteria: { verified: 'a', active: 'b' } },
  '/api/governance/proposals': { proposals: [] }, '/api/leaderboard': [], '/api/events': {}, '/api/boss/sync': { taps: 0, reward: 0 },
}
const errors = []
async function main(motion, shot) {
  profile = freshProfile()
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--no-sandbox'] })
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, isMobile: false })
  await ctx.addInitScript(m => { localStorage.setItem('golden-egg-lang', 'uz'); localStorage.setItem('golden-egg-motion', m) }, motion)
  await ctx.route('http://app.test/**', async route => {
    const url = new URL(route.request().url())
    if (url.pathname.startsWith('/api/')) {
      if (url.pathname === '/api/game/open-egg') {
        profile.eggOpened = true; profile.gold += 10; profile.xp += 5
        await new Promise(r => setTimeout(r, 700))
        return route.fulfill({ json: { reward: { gold: 10, xp: 5 }, profile } })
      }
      if (url.pathname.startsWith('/api/admin')) return route.fulfill({ status: 403, json: { detail: 'forbidden' } })
      if (url.pathname === '/api/me') return route.fulfill({ json: profile })
      if (url.pathname in api) return route.fulfill({ json: api[url.pathname] })
      return route.fulfill({ json: {} })
    }
    const file = url.pathname === '/' ? '/index.html' : url.pathname
    const p = path.join(SITE, file)
    if (!fs.existsSync(p)) return route.fulfill({ status: 404, body: 'nf' })
    return route.fulfill({ body: fs.readFileSync(p), contentType: MIME[path.extname(p)] || 'text/plain' })
  })
  const page = await ctx.newPage()
  page.on('pageerror', e => errors.push(`[${motion}] pageerror: ${e.message}`))
  page.on('console', m => { if (m.type() === 'error') errors.push(`[${motion}] console: ${m.text()}`) })
  await page.goto('http://app.test/', { waitUntil: 'domcontentloaded' })
  await page.waitForSelector('.big-egg, .arena-main-btn, .bottom-nav', { timeout: 15000 })
  const log = s => console.log(`[${motion}] ${s}`)
  log('home loaded')

  // 1. Golden Reveal
  await page.click('.arena-main-btn')
  await page.waitForSelector('.gr-overlay', { timeout: 5000 })
  log('reveal overlay visible')
  await page.waitForSelector('.gr-card', { timeout: 8000 })
  const card = await page.textContent('.gr-card')
  log('reveal card: ' + card.replace(/\s+/g, ' '))
  if (shot) await page.screenshot({ path: `/tmp/shot-reveal-${motion}.png` })
  await page.click('.gr-overlay .primary-btn')
  await page.waitForSelector('.gr-overlay', { state: 'detached', timeout: 3000 })
  log('reveal closed')

  // 2. Hub: Missiya -> Meteor
  await page.click('.hub-tabs button:has-text("Missiya")')
  await page.waitForSelector('.meteor-card')
  await page.click('.meteor-card .chip.active:has-text("Boshlash")')
  await page.waitForSelector('.meteor-hit', { timeout: 4000 })
  let caught = 0
  for (let i = 0; i < 12; i++) {
    const hit = await page.$('.meteor-hit')
    if (hit) { await hit.click({ force: true }).catch(() => {}); caught++ }
    await page.waitForTimeout(200)
  }
  const score = await page.textContent('.meteor-bar')
  log('meteor bar: ' + score.replace(/\s+/g, ' ') + ` (clicks ${caught})`)
  if (shot) await page.screenshot({ path: `/tmp/shot-meteor-${motion}.png`, fullPage: false })

  // 3. Hub: Sir -> Rift Run, solve the round by watching the lit pads
  await page.click('.hub-tabs button:has-text("Sir")')
  await page.waitForSelector('.rift-card')
  await page.evaluate(() => {
    window.__lit = []
    const pads = [...document.querySelectorAll('.rift-pad')]
    const mo = new MutationObserver(() => {
      pads.forEach((p, i) => { if (p.classList.contains('is-lit') && window.__lit[window.__lit.length - 1] !== i) window.__lit.push(i) })
    })
    mo.observe(document.querySelector('.rift-pads'), { attributes: true, subtree: true, attributeFilter: ['class'] })
  })
  await page.click('.rift-card .chip.active:has-text("Boshlash")')
  await page.waitForFunction(() => (document.querySelector('.rift-status')?.textContent || '').includes('navbatdasiz'), null, { timeout: 8000 })
  const seq = await page.evaluate(() => window.__lit)
  log('rift shown seq: ' + JSON.stringify(seq))
  for (const i of seq) await page.click(`.rift-pad-${i}`, { force: true })
  await page.waitForTimeout(300)
  const st1 = await page.textContent('.rift-status')
  log('rift after round 1: ' + st1 + ' | ' + (await page.textContent('.rift-bar')).replace(/\s+/g, ' '))
  if (shot) await page.screenshot({ path: `/tmp/shot-rift-${motion}.png` })
  await browser.close()
}
(async () => {
  await main('full', true)
  await main('off', false)
  console.log('ERRORS:', errors.length ? errors.join('\n') : 'none')
})().catch(e => { console.error('TEST FAILED:', e.message); console.error('ERRORS:', errors.join('\n')); process.exit(1) })
