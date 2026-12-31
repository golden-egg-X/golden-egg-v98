import { friendRate } from '../frontend/src/economy.ts'
import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import worker, { levelFor, rankFor } from '../cloudflare/worker.ts';
import { sendBroadcast } from '../cloudflare/broadcast.ts';

const TOKEN = '123:test-token';

// Small D1 stand-in on top of node:sqlite (batch = one transaction, like D1).
function d1() {
  const db = new DatabaseSync(':memory:');
  const dir = new URL('../cloudflare/migrations/', import.meta.url);
  for (const f of readdirSync(dir).sort()) db.exec(readFileSync(new URL(f, dir), 'utf8'));
  const prepare = (sql: string, args: any[] = []): any => {
    let positional = 0;
    const sqliteSql = sql.replace(/\?(\d+)?/g, (_match, index) => `:p${index ?? ++positional}`);
    const params = Object.fromEntries(args.map((value, index) => [`p${index + 1}`, value]));
    const run = () => { const result = db.prepare(sqliteSql).run(params); return { results: [], meta: { changes: Number(result.changes), last_row_id: Number(result.lastInsertRowid) } }; };
    return {
      bind: (...a: any[]) => prepare(sql, a),
      first: async () => db.prepare(sqliteSql).get(params) ?? null,
      all: async () => ({ results: db.prepare(sqliteSql).all(params), meta: {} }),
      run: async () => run(),
      _run: run,
    };
  };
  return {
    prepare,
    batch: async (statements: any[]) => {
      db.exec('BEGIN');
      try { const out = statements.map((s) => s._run()); db.exec('COMMIT'); return out; }
      catch (e) { db.exec('ROLLBACK'); throw e; }
    },
  };
}

function initData(id: number, { startParam = '', authDate = Math.floor(Date.now() / 1000), token = TOKEN } = {}) {
  const fields: Record<string, string> = { auth_date: String(authDate), user: JSON.stringify({ id, first_name: `U${id}` }) };
  if (startParam) fields.start_param = startParam;
  const check = Object.keys(fields).sort().map((k) => `${k}=${fields[k]}`).join('\n');
  const secret = createHmac('sha256', 'WebAppData').update(token).digest();
  fields.hash = createHmac('sha256', secret).update(check).digest('hex');
  return new URLSearchParams(fields).toString();
}

function app() {
  const env: any = { DB: d1(), TELEGRAM_BOT_TOKEN: TOKEN, MINI_APP_URL: 'https://t.me/bot/app' };
  return async (path: string, data?: string, body?: unknown) => {
    const res = await worker.fetch(new Request(`https://x.dev${path}`, {
      method: body === undefined ? 'GET' : 'POST',
      headers: data ? { authorization: `tma ${data}` } : {},
      body: body === undefined ? undefined : JSON.stringify(body),
    }), env);
    return { status: res.status, body: await res.json() as any };
  };
}

test('rejects missing, forged and expired initData', async () => {
  const call = app();
  assert.equal((await call('/api/me')).status, 401);
  assert.equal((await call('/api/me', initData(5, { token: 'other' }))).status, 401);
  assert.equal((await call('/api/me', initData(5).replace('U5', 'U6'))).status, 401);
  assert.equal((await call('/api/me', initData(5, { authDate: 1000 }))).status, 401);
  assert.equal((await call('/api/me', initData(5))).status, 200);
});

test('each user has own balance; egg only once per day, even concurrently', async () => {
  const call = app();
  const results = await Promise.all([1, 2, 3].map(() => call('/api/game/open-egg', initData(10), {})));
  assert.deepEqual(results.map((r) => r.status).sort(), [200, 409, 409]);
  assert.equal((await call('/api/me', initData(10))).body.gold, 50);
  assert.equal((await call('/api/me', initData(11))).body.gold, 0);
});

test('tasks are checked on the server and paid once', async () => {
  const call = app(), me = initData(20);
  const claim = (id: string) => call('/api/tasks/claim', me, { id });
  assert.equal((await claim('first_egg')).status, 400);
  await call('/api/game/open-egg', me, {});
  assert.equal((await claim('first_egg')).status, 200);
  assert.equal((await claim('first_egg')).status, 409);
  assert.equal((await claim('join_clan')).status, 400);
  assert.equal((await claim('invite_5')).status, 400);
  assert.equal((await claim('toString')).status, 400);
  assert.equal((await call('/api/me', me)).body.xp, 15);
});

test('referral no longer pays GOLD; verified referrals are still counted', async () => {
  mock.timers.enable({ apis: ['Date'], now: Date.UTC(2026, 0, 1, 12) });
  try {
    const call = app();
    await call('/api/me', initData(1));
    for (let day = 0; day < 3; day++) {
      await call('/api/game/open-egg', initData(2, { startParam: 'ref_1' }), {});
      mock.timers.tick(86_400_000);
    }
    const me = (await call('/api/me', initData(1))).body;
    assert.equal(me.gold, 0);
    assert.equal(me.referrals, 1);
  } finally { mock.timers.reset(); }
});

test('friend payout tiers: the rate depends on the total count of active friends', () => {
  assert.equal(friendRate(1), 15_000);
  assert.equal(friendRate(50), 15_000);
  assert.equal(friendRate(51), 20_000);
  assert.equal(friendRate(100), 20_000);
  assert.equal(friendRate(101), 25_000);
  assert.equal(friendRate(200), 25_000);
  assert.equal(friendRate(201), 30_000);
});

test('no self-referral and no late referrer binding', async () => {
  const call = app();
  await call('/api/game/open-egg', initData(30, { startParam: 'ref_30' }), {});
  await call('/api/me', initData(31));
  await call('/api/me', initData(32));
  await call('/api/game/open-egg', initData(31, { startParam: 'ref_32' }), {});
  assert.equal((await call('/api/me', initData(30))).body.referrals, 0);
  assert.equal((await call('/api/me', initData(32))).body.invited, 0);
});

test('leaderboard hides private profiles and never leaks Telegram IDs', async () => {
  const call = app();
  await call('/api/game/open-egg', initData(40), {});
  await call('/api/game/open-egg', initData(41), {});
  await call('/api/settings', initData(41), { hidden: true });
  const board = (await call('/api/leaderboard?type=weekly', initData(40))).body;
  assert.deepEqual(board, [{ position: 1, name: 'U40', score: 10, me: true }]);
});

test('level and rank boundaries', () => {
  assert.equal(levelFor(99), 1);
  assert.equal(levelFor(100), 2);
  assert.equal(levelFor(999999), 100);
  assert.equal(rankFor(5), 'Beginner');
  assert.equal(rankFor(6), 'Trader');
  assert.equal(rankFor(76), 'King');
});

test('egg categories unlock on the server, one egg per day, items by count', async () => {
  mock.timers.enable({ apis: ['Date'], now: Date.UTC(2026, 0, 1, 12) });
  try {
    const call = app();
    const open = (type: string) => call('/api/game/open-egg', initData(50), { type });
    assert.equal((await open('silver')).status, 403);
    assert.equal((await open('gold')).status, 403);
    assert.equal((await open('toString')).status, 400);
    for (let day = 0; day < 7; day++) {
      assert.equal((await call('/api/game/open-egg', initData(50), {})).status, 200);
      mock.timers.tick(86_400_000);
    }
    assert.equal((await open('gold')).body.reward.gold, 100);
    assert.equal((await open('bronze')).status, 409);
    const eggs = (await call('/api/eggs', initData(50))).body;
    assert.deepEqual(eggs.map((e: any) => e.items.filter((i: any) => i.owned).length), [3, 0, 1]);
  } finally { mock.timers.reset(); }
});

test('health and public config expose safe deployment metadata without authentication', async () => {
  const env: any = { DB: d1(), ASSETS: { fetch: async () => new Response('asset') } };
  const health = await worker.fetch(new Request('https://x.dev/health'), env);
  assert.equal(health.status, 200);
  assert.equal((await health.json() as any).status, 'ok');

  const config = await worker.fetch(new Request('https://x.dev/api/config'), env);
  const body = await config.json() as any;
  assert.equal(config.status, 200);
  assert.equal(body.brand, 'GOLDEN EGG');
  assert.equal(body.jetton_master_address, null);
  assert.equal(body.token_status, 'not_deployed_or_verified');
});

test('unknown API endpoints return JSON 404 after authentication', async () => {
  const call = app();
  const result = await call('/api/does-not-exist', initData(777));
  assert.equal(result.status, 404);
  assert.equal(result.body.detail, 'Not found');
});

test('achievements are server-verified and rewards are claimed once', async () => {
  const call = app(), me = initData(88);
  const list = () => call('/api/achievements', me);
  const claim = (id: string) => call('/api/achievements/claim', me, { id });
  assert.equal((await claim('first_egg')).status, 403);
  await call('/api/game/open-egg', me, {});
  const first = (await list()).body.find((a: any) => a.id === 'first_egg');
  assert.equal(first.completed, true);
  assert.equal(first.claimed, false);
  assert.equal((await claim('first_egg')).status, 200);
  assert.equal((await claim('first_egg')).status, 409);
  assert.equal((await claim('toString')).status, 400);
  assert.equal((await call('/api/me', me)).body.gold, 75);
});


test('campaign listing, detail and joining are authenticated and idempotent', async () => {
  const call = app(), me = initData(901);
  await call('/api/me', me);
  // Seed through a dedicated test D1 handle by creating a local app fixture.
  const database = d1();
  database.prepare(`INSERT INTO users (telegram_id, first_name) VALUES (?, ?)`).bind(901, 'U901').run();
  database.prepare(`INSERT INTO campaigns (id, title, description, status, starts_at, ends_at, goal_count)
    VALUES (?, ?, ?, 'active', ?, ?, ?)`).bind('launch_week', 'Launch Week', 'Birinchi kampaniya',
      new Date(Date.now() - 86400000).toISOString(), new Date(Date.now() + 86400000).toISOString(), 100).run();
  const env: any = { DB: database, TELEGRAM_BOT_TOKEN: TOKEN };
  const request = async (path: string, body?: unknown) => {
    const response = await worker.fetch(new Request(`https://x.dev${path}`, {
      method: body === undefined ? 'GET' : 'POST',
      headers: { authorization: `tma ${me}` , ...(body === undefined ? {} : { 'content-type': 'application/json' }) },
      body: body === undefined ? undefined : JSON.stringify(body),
    }), env);
    return { status: response.status, body: await response.json() as any };
  };
  assert.equal((await request('/api/campaigns')).body.length, 1);
  assert.equal((await request('/api/campaigns/detail?id=launch_week')).body.title, 'Launch Week');
  assert.equal((await request('/api/campaigns/join', { id: 'bad id' })).status, 400);
  assert.equal((await request('/api/campaigns/join', { id: 'launch_week' })).status, 201);
  const again = await request('/api/campaigns/join', { id: 'launch_week' });
  assert.equal(again.status, 200);
  assert.equal(again.body.already_joined, true);
  assert.equal((await request('/api/campaigns/detail?id=launch_week')).body.participants, 1);
});

test('campaign API rejects inactive campaigns and event ingestion is allow-listed', async () => {
  const database = d1(), me = initData(902);
  const env: any = { DB: database, TELEGRAM_BOT_TOKEN: TOKEN };
  const call = async (path: string, body?: unknown) => {
    const response = await worker.fetch(new Request(`https://x.dev${path}`, {
      method: body === undefined ? 'GET' : 'POST',
      headers: { authorization: `tma ${me}`, ...(body === undefined ? {} : { 'content-type': 'application/json' }) },
      body: body === undefined ? undefined : JSON.stringify(body),
    }), env);
    return { status: response.status, body: await response.json() as any };
  };
  await call('/api/me');
  database.prepare(`INSERT INTO campaigns (id, title, status) VALUES (?, ?, 'draft')`)
    .bind('draft_one', 'Draft').run();
  assert.equal((await call('/api/campaigns/join', { id: 'draft_one' })).status, 409);
  assert.equal((await call('/api/events', { event: 'arbitrary_event' })).status, 400);
  assert.equal((await call('/api/events', { event: 'app_open', properties: { screen: 'home', wallet_address: 'secret' } })).status, 201);
  const stored = await database.prepare(`SELECT properties_json FROM product_events WHERE event_name = 'app_open'`).first();
  assert.equal(stored.properties_json, '{\"screen\":\"home\"}');
});

test('admin APIs require configured Telegram IDs and audit aggregate access', async () => {
  const database = d1(), me = initData(9901), other = initData(9902);
  const env: any = { DB: database, TELEGRAM_BOT_TOKEN: TOKEN, ADMIN_TELEGRAM_IDS: '9901' };
  const call = async (auth: string, path: string, body?: unknown) => {
    const response = await worker.fetch(new Request(`https://x.dev${path}`, {
      method: body === undefined ? 'GET' : 'POST',
      headers: { authorization: `tma ${auth}`, ...(body === undefined ? {} : { 'content-type': 'application/json' }) },
      body: body === undefined ? undefined : JSON.stringify(body),
    }), env);
    return { status: response.status, body: await response.json() as any };
  };
  assert.equal((await call(other, '/api/admin/metrics')).status, 403);
  assert.equal((await call(me, '/api/admin/metrics?days=14')).status, 400);
  const metrics = await call(me, '/api/admin/metrics?days=7');
  assert.equal(metrics.status, 200);
  assert.equal(metrics.body.users.total, 2);
  assert.equal((await call(me, '/api/admin/fraud')).status, 200);
  database.prepare(`INSERT INTO fraud_flags (user_id, reason_code, severity) VALUES (?, ?, ?)`)
    .bind(9902, 'velocity_spike', 'review').run();
  const queue = await call(me, '/api/admin/fraud');
  assert.equal(queue.body.length, 1);
  assert.equal('user_id' in queue.body[0], false);
  assert.equal((await call(me, '/api/admin/fraud/update', { id: 1, status: 'resolved' })).status, 200);
  assert.equal((await call(me, '/api/admin/fraud/update', { id: 1, status: 'admin' })).status, 400);
  const audit = await database.prepare('SELECT COUNT(*) AS n FROM admin_audit_logs WHERE actor_user_id = 9901').first<any>();
  assert.equal(audit.n, 4);
});

test('Referral 2.0 funnel derives verified and active states from distinct server ledger days', async () => {
  const database = d1(), inviter = initData(9100), inviteeVerified = initData(9101, { startParam: 'ref_9100' }),
    inviteeActive = initData(9102, { startParam: 'ref_9100' }), inviteeNew = initData(9103, { startParam: 'ref_9100' });
  const env: any = { DB: database, TELEGRAM_BOT_TOKEN: TOKEN };
  const call = async (auth: string, path: string, body?: unknown) => {
    const response = await worker.fetch(new Request(`https://x.dev${path}`, {
      method: body === undefined ? 'GET' : 'POST',
      headers: { authorization: `tma ${auth}`, ...(body === undefined ? {} : { 'content-type': 'application/json' }) },
      body: body === undefined ? undefined : JSON.stringify(body),
    }), env);
    return { status: response.status, body: await response.json() as any };
  };
  await call(inviter, '/api/me');
  await call(inviteeVerified, '/api/me');
  await call(inviteeActive, '/api/me');
  await call(inviteeNew, '/api/me');
  database.prepare(`INSERT INTO ledger (user_id, idem_key, kind, gold, day) VALUES (?, ?, 'egg', 50, ?)`)
    .bind(9101, 'test:9101:day1', '2026-01-01').run();
  for (let day = 1; day <= 3; day++) {
    database.prepare(`INSERT INTO ledger (user_id, idem_key, kind, gold, day) VALUES (?, ?, 'egg', 50, ?)`)
      .bind(9102, `test:9102:${day}`, `2026-01-0${day}`).run();
  }
  await call(inviter, '/api/events', { event: 'referral_link_shared' });
  const funnel = await call(inviter, '/api/referrals/funnel');
  assert.equal(funnel.status, 200);
  assert.deepEqual({ shares: funnel.body.shares, registered: funnel.body.registered,
    verified: funnel.body.verified, active: funnel.body.active },
    { shares: 1, registered: 3, verified: 1, active: 1 });
  assert.equal(JSON.stringify(funnel.body).includes('9101'), false);
  assert.equal((await call(inviteeNew, '/api/referrals/funnel')).body.registered, 0);
});

test('referral abuse: malformed start parameters never bind a referrer', async () => {
  const call = app();
  await call('/api/me', initData(1));
  let id = 100;
  for (const startParam of ['ref_', 'ref_abc', 'ref_-1', 'ref_1x', 'REF_1', 'ref_999999', `ref_${'1'.repeat(16)}`]) {
    assert.equal((await call('/api/me', initData(id++, { startParam }))).status, 200);
  }
  assert.equal((await call('/api/referrals/funnel', initData(1))).body.registered, 0);
});

test('referral abuse: first referrer wins and replayed data pays once', async () => {
  const call = app();
  await call('/api/me', initData(1));
  await call('/api/me', initData(2));
  mock.timers.enable({ apis: ['Date'], now: Date.now() });
  try {
    for (let day = 0; day < 2; day++) {
      await Promise.all([1, 2, 3].map(() => call('/api/game/open-egg', initData(3, { startParam: 'ref_1' }), {})));
      mock.timers.tick(86_400_000);
    }
  } finally { mock.timers.reset(); }
  await call('/api/me', initData(3, { startParam: 'ref_2' }));
  assert.equal((await call('/api/me', initData(1))).body.referrals, 1);
  assert.equal((await call('/api/me', initData(2))).body.invited, 0);
});

test('referral abuse: a tampered start parameter is rejected', async () => {
  const call = app();
  await call('/api/me', initData(1));
  await call('/api/me', initData(2));
  const forged = initData(3, { startParam: 'ref_1' }).replace('ref_1', 'ref_2');
  assert.equal((await call('/api/me', forged)).status, 401);
});

test('fraud scan creates explainable review flags idempotently and never punishes accounts', async () => {
  const database = d1(), me = initData(9901), other = initData(9902);
  const env: any = { DB: database, TELEGRAM_BOT_TOKEN: TOKEN, ADMIN_TELEGRAM_IDS: '9901' };
  const call = async (auth: string, path: string, body?: unknown) => {
    const response = await worker.fetch(new Request(`https://x.dev${path}`, {
      method: body === undefined ? 'GET' : 'POST',
      headers: { authorization: `tma ${auth}`, ...(body === undefined ? {} : { 'content-type': 'application/json' }) },
      body: body === undefined ? undefined : JSON.stringify(body),
    }), env);
    return { status: response.status, body: await response.json() as any };
  };
  // Seed a referrer with 12 brand-new invitees who have no activity at all.
  database.prepare('INSERT INTO users (telegram_id, first_name) VALUES (?, ?)').bind(9950, 'Ref').run();
  for (let i = 0; i < 12; i++) {
    database.prepare('INSERT INTO users (telegram_id, first_name, referred_by) VALUES (?, ?, ?)')
      .bind(10001 + i, `Inv${i}`, 9950).run();
  }
  assert.equal((await call(other, '/api/admin/fraud/scan', {})).status, 403);
  const first = await call(me, '/api/admin/fraud/scan', {});
  assert.equal(first.status, 200);
  assert.equal(first.body.created, 2);
  assert.equal(first.body.rules.referral_burst, 1);
  assert.equal(first.body.rules.inactive_invitee_cluster, 1);
  // Re-running while flags are still open must not duplicate them.
  const second = await call(me, '/api/admin/fraud/scan', {});
  assert.equal(second.body.created, 0);
  const queue = await call(me, '/api/admin/fraud');
  assert.equal(queue.body.length, 2);
  assert.ok(queue.body.every((row: any) => row.severity === 'review' && !('user_id' in row)));
  // Flags never change balances or account state: the referrer keeps zero gold.
  const balance = await database.prepare('SELECT COUNT(*) AS n FROM ledger WHERE user_id = 9950').first<any>();
  assert.equal(balance.n, 0);
  const audit = await database.prepare("SELECT COUNT(*) AS n FROM admin_audit_logs WHERE action = 'fraud.scan'").first<any>();
  assert.equal(audit.n, 2);
});

test('clans: create, join by code, capacity, owner-only moderation and no Telegram ID leaks', async () => {
  const database = d1();
  const env: any = { DB: database, TELEGRAM_BOT_TOKEN: TOKEN };
  const call = async (auth: string, path: string, body?: unknown) => {
    const response = await worker.fetch(new Request(`https://x.dev${path}`, {
      method: body === undefined ? 'GET' : 'POST',
      headers: { authorization: `tma ${auth}`, ...(body === undefined ? {} : { 'content-type': 'application/json' }) },
      body: body === undefined ? undefined : JSON.stringify(body),
    }), env);
    return { status: response.status, text: await response.text(), body: null as any };
  };
  const parsed = async (auth: string, path: string, body?: unknown) => {
    const r = await call(auth, path, body);
    return { status: r.status, body: JSON.parse(r.text) as any, text: r.text };
  };
  const owner = initData(77001), member = initData(77002), late = initData(77004);

  const created = await parsed(owner, '/api/clan/create', { name: 'Alfa' });
  assert.equal(created.status, 200);
  assert.equal(created.body.clan.role, 'owner');
  assert.match(created.body.clan.invite_code, /^[A-Z2-9]{8}$/);
  const code = created.body.clan.invite_code;

  // Invite codes are shown to the owner only; Telegram IDs never appear in responses.
  assert.equal((await parsed(member, '/api/clan/join', { code: code.toLowerCase() })).status, 200);
  const ownerView = await parsed(owner, '/api/clan');
  assert.equal(ownerView.body.clan.member_count, 2);
  assert.equal(/\b77001\b|\b77002\b/.test(ownerView.text), false);
  const memberView = await parsed(member, '/api/clan');
  assert.equal(memberView.body.clan.invite_code, null);

  // Duplicate names, bad codes, invalid names and full clans are rejected.
  assert.equal((await parsed(late, '/api/clan/create', { name: 'Alfa' })).status, 409);
  assert.equal((await parsed(late, '/api/clan/join', { code: 'ZZZZZZZZ' })).status, 404);
  assert.equal((await parsed(late, '/api/clan/join', { code: 'bad' })).status, 400);
  assert.equal((await parsed(late, '/api/clan/create', { name: 'x' })).status, 400);
  database.prepare('UPDATE clans SET max_members = 2').run();
  assert.equal((await parsed(late, '/api/clan/join', { code })).status, 409);

  // Only the owner moderates; the owner cannot leave while members remain.
  const memberRef = ownerView.body.clan.members.find((m: any) => !m.is_you && m.role === 'member').ref;
  assert.equal((await parsed(member, '/api/clan/kick', { ref: memberRef })).status, 403);
  assert.equal((await parsed(owner, '/api/clan/leave', {})).status, 409);
  assert.equal((await parsed(owner, '/api/clan/kick', { ref: memberRef })).status, 200);
  assert.equal((await parsed(member, '/api/clan')).body.clan, null);
  assert.equal((await parsed(owner, '/api/clan/kick', { ref: 999999 })).status, 404);

  // Once alone, the owner can leave and the clan is removed.
  assert.equal((await parsed(owner, '/api/clan/leave', {})).status, 200);
  const remaining = await database.prepare('SELECT COUNT(*) AS n FROM clans').first<any>();
  assert.equal(remaining.n, 0);
  assert.equal((await parsed(late, '/api/clan/create', { name: 'Beta' })).status, 200);
});

test('clan audit: owner sees create/join/kick/leave events with names only', async () => {
  const database = d1();
  const env: any = { DB: database, TELEGRAM_BOT_TOKEN: TOKEN };
  const req = async (auth: string, path: string, body?: unknown) => {
    const r = await worker.fetch(new Request(`https://x.dev${path}`, {
      method: body === undefined ? 'GET' : 'POST',
      headers: { authorization: `tma ${auth}`, ...(body === undefined ? {} : { 'content-type': 'application/json' }) },
      body: body === undefined ? undefined : JSON.stringify(body) }), env);
    const text = await r.text();
    return { status: r.status, body: JSON.parse(text), text };
  };
  const owner = initData(78001), member = initData(78002);
  const code = (await req(owner, '/api/clan/create', { name: 'Gamma' })).body.clan.invite_code;
  await req(member, '/api/clan/join', { code });
  const ref = (await req(owner, '/api/clan')).body.clan.members.find((m: any) => !m.is_you).ref;
  assert.equal((await req(owner, '/api/clan/kick', { ref })).status, 200);

  const audit = await req(owner, '/api/clan/audit');
  assert.equal(audit.status, 200);
  const actions = audit.body.events.map((e: any) => e.action);
  assert.deepEqual(actions, ['kicked', 'joined', 'created']); // newest first
  assert.equal(audit.body.events[0].target, 'U78002');
  // Names only: no Telegram IDs in the audit payload.
  assert.equal(/\b78001\b|\b78002\b/.test(audit.text), false);

  // Owner-only: a member who has been removed cannot read the trail; a member still in the clan cannot either.
  assert.equal((await req(member, '/api/clan/audit')).status, 409);
  await req(owner, '/api/clan/join', {}); // no-op guard path: owner already in clan
  const second = await req(member, '/api/clan/join', { code });
  assert.equal(second.status, 200);
  assert.equal((await req(member, '/api/clan/audit')).status, 403);
  assert.equal((await req(member, '/api/clan/leave', {})).status, 200);
  assert.equal((await req(owner, '/api/clan/audit')).body.events[0].action, 'left');
});

test('community governance: proposal review, one-account-one-vote, close and audit', async () => {
  const database = d1();
  const env: any = { DB: database, TELEGRAM_BOT_TOKEN: TOKEN, ADMIN_TELEGRAM_IDS: '99001' };
  const req = async (auth: string, path: string, body?: unknown) => {
    const r = await worker.fetch(new Request(`https://x.dev${path}`, {
      method: body === undefined ? 'GET' : 'POST',
      headers: { authorization: `tma ${auth}`, ...(body === undefined ? {} : { 'content-type': 'application/json' }) },
      body: body === undefined ? undefined : JSON.stringify(body) }), env);
    return { status: r.status, body: await r.json() as any };
  };
  const author = initData(99002), voter = initData(99003), admin = initData(99001);
  const invalid = await req(author, '/api/governance/proposals', { title: 'Short', description: 'Too short', category: 'product' });
  assert.equal(invalid.status, 400);
  const created = await req(author, '/api/governance/proposals', {
    title: 'Academy content priorities',
    description: 'Let the community help prioritize the next learning modules and language coverage.',
    category: 'community',
  });
  assert.equal(created.status, 201);
  const proposalId = created.body.id;
  assert.equal((await req(voter, '/api/governance/vote', { proposal_id: proposalId, choice: 'for' })).status, 409);
  assert.equal((await req(author, '/api/governance/proposals', {
    title: 'Another proposal from same account',
    description: 'This second proposal should be blocked by the daily submission limit.',
    category: 'product',
  })).status, 429);
  assert.equal((await req(voter, '/api/admin/governance/open', { proposal_id: proposalId })).status, 403);
  assert.equal((await req(voter, '/api/governance/vote', { proposal_id: proposalId, choice: 'invalid' })).status, 400);
  assert.equal((await req(admin, '/api/admin/governance/open', { proposal_id: proposalId })).status, 200);
  assert.equal((await req(voter, '/api/governance/vote', { proposal_id: proposalId, choice: 'for' })).status, 200);
  assert.equal((await req(voter, '/api/governance/vote', { proposal_id: proposalId, choice: 'against' })).status, 409);
  const listed = await req(author, '/api/governance/proposals');
  assert.equal(listed.body.proposals[0].votes_for, 1);
  assert.equal(listed.body.proposals[0].my_vote, null);
  assert.equal(listed.body.model, 'one_telegram_account_one_vote');
  assert.equal(Object.hasOwn(listed.body.proposals[0], 'created_by'), false);
  assert.equal(Object.hasOwn(listed.body.proposals[0], 'user_id'), false);
  assert.equal((await req(admin, '/api/admin/governance/close', { proposal_id: proposalId })).status, 200);
  assert.equal((await req(author, '/api/governance/vote', { proposal_id: proposalId, choice: 'abstain' })).status, 409);
  const audit = await database.prepare("SELECT action FROM admin_audit_logs WHERE target_type = 'governance_proposal' ORDER BY id").all<any>();
  assert.deepEqual(audit.results.map((x: any) => x.action), ['governance_open', 'governance_close']);
});

test('clan leaderboard and mission: server-derived, no carry-over, hidden profiles excluded', async () => {
  const database = d1();
  const env: any = { DB: database, TELEGRAM_BOT_TOKEN: TOKEN };
  const call = async (id: number, path: string, body?: unknown) => {
    const res = await worker.fetch(new Request(`https://x.dev${path}`, {
      method: body === undefined ? 'GET' : 'POST',
      headers: { authorization: `tma ${initData(id)}` },
      body: body === undefined ? undefined : JSON.stringify(body),
    }), env);
    return res.json() as Promise<any>;
  };
  const code = (await call(88001, '/api/clan/create', { name: 'Gamma' })).clan.invite_code;
  await call(88002, '/api/clan/join', { code });
  await call(88001, '/api/game/open-egg', {});
  await call(88002, '/api/game/open-egg', {});
  // Activity dated before joining must not count.
  await database.prepare(`INSERT INTO ledger (user_id, idem_key, kind, gold, xp, day) VALUES (88002, 'old', 'egg', 0, 500, '2000-01-01')`).run();

  assert.equal((await call(88001, '/api/clan')).clan.mission.progress, 2);
  const [before] = await call(88001, '/api/clan/leaderboard');
  assert.equal(before.mine, true);
  assert.equal(before.members, 2);
  assert.ok(before.score > 0 && before.score < 500);
  assert.equal(JSON.stringify(before).includes('88001'), false);

  await call(88002, '/api/settings', { hidden: true });
  const [after] = await call(88001, '/api/clan/leaderboard');
  assert.equal(after.score, before.score / 2);
  assert.equal((await call(88003, '/api/clan/leaderboard'))[0].mine, false);
});

test('bot webhook: secret required, /start opens the Mini App and keeps a valid referral', async () => {
  const env: any = { DB: d1(), TELEGRAM_BOT_TOKEN: TOKEN, TELEGRAM_WEBHOOK_SECRET: 's3cret', MINI_APP_URL: 'https://t.me/bot/app' };
  const send = async (text: string, secret = 's3cret', type = 'private', e = env) => {
    const res = await worker.fetch(new Request('https://x.dev/telegram/webhook', {
      method: 'POST', headers: { 'x-telegram-bot-api-secret-token': secret },
      body: JSON.stringify({ message: { text, chat: { id: 5, type } } }),
    }), e);
    const raw = await res.text();
    return { status: res.status, body: raw ? JSON.parse(raw) : null };
  };
  assert.equal((await send('/start', 'wrong')).status, 401);
  assert.equal((await send('/start', '', 'private', { ...env, TELEGRAM_WEBHOOK_SECRET: undefined })).status, 401);
  const url = async (text: string) => (await send(text)).body.reply_markup.inline_keyboard[0][0].url;
  assert.equal(await url('/start ref_42'), 'https://t.me/bot/app?startapp=ref_42');
  assert.equal(await url('/start evil&x=1'), 'https://t.me/bot/app');
  assert.ok((await send('salom')).body.reply_markup.keyboard);
  assert.equal((await send('/start', 's3cret', 'group')).body, null);
});

test('bot replies in the Telegram language of the sender, English otherwise', async () => {
  const env: any = { DB: d1(), TELEGRAM_BOT_TOKEN: TOKEN, TELEGRAM_WEBHOOK_SECRET: 's3cret', MINI_APP_URL: 'https://t.me/bot/app' };
  const button = async (language_code?: string) => {
    const res = await worker.fetch(new Request('https://x.dev/telegram/webhook', {
      method: 'POST', headers: { 'x-telegram-bot-api-secret-token': 's3cret' },
      body: JSON.stringify({ message: { text: '/start', chat: { id: 5, type: 'private' }, from: { language_code } } }),
    }), env);
    return (await res.json() as any).reply_markup.inline_keyboard[0][0].text;
  };
  const expected: Record<string, string> = { en: 'Open the game', ru: 'Открыть игру', uz: 'O‘yinni ochish', es: 'Abrir el juego', fa: 'باز کردن بازی', ar: 'افتح اللعبة', id: 'Buka game', 'pt-br': 'Abrir o jogo', tr: 'Oyunu aç', vi: 'Mở trò chơi' };
  for (const [code, label] of Object.entries(expected)) assert.equal(await button(code), label);
  for (const code of [undefined, 'de', 'constructor']) assert.equal(await button(code), 'Open the game');
});

test('clans: repeated leave and kick requests are logged once', async () => {
  const database = d1();
  const env: any = { DB: database, TELEGRAM_BOT_TOKEN: TOKEN };
  const call = async (id: number, path: string, body?: unknown) => {
    const res = await worker.fetch(new Request(`https://x.dev${path}`, {
      method: body === undefined ? 'GET' : 'POST',
      headers: { authorization: `tma ${initData(id)}` },
      body: body === undefined ? undefined : JSON.stringify(body),
    }), env);
    return res.json() as Promise<any>;
  };
  const count = async (action: string) => (await database.prepare(`SELECT COUNT(*) AS n FROM clan_audit_logs WHERE action = '${action}'`).first() as any).n;
  const code = (await call(99001, '/api/clan/create', { name: 'Delta' })).clan.invite_code;
  await call(99002, '/api/clan/join', { code });
  await Promise.all([call(99002, '/api/clan/leave', {}), call(99002, '/api/clan/leave', {})]);
  assert.equal(await count('left'), 1);
  await call(99002, '/api/clan/join', { code });
  const ref = (await call(99001, '/api/clan')).clan.members.find((m: any) => !m.is_you).ref;
  await Promise.all([call(99001, '/api/clan/kick', { ref }), call(99001, '/api/clan/kick', { ref })]);
  assert.equal(await count('kicked'), 1);
});

test('governance abuse: concurrent requests, expired vote and hidden author', async () => {
  const database = d1();
  const env: any = { DB: database, TELEGRAM_BOT_TOKEN: TOKEN, ADMIN_TELEGRAM_IDS: '66001' };
  const req = async (id: number, path: string, body?: unknown) => {
    const r = await worker.fetch(new Request(`https://x.dev${path}`, {
      method: body === undefined ? 'GET' : 'POST',
      headers: { authorization: `tma ${initData(id)}` },
      body: body === undefined ? undefined : JSON.stringify(body) }), env);
    return { status: r.status, body: await r.json() as any };
  };
  const proposal = { title: 'Concurrent proposal', description: 'A sufficiently long description used for abuse testing.', category: 'community' };
  const sent = await Promise.all([req(66002, '/api/governance/proposals', proposal), req(66002, '/api/governance/proposals', proposal)]);
  assert.deepEqual(sent.map((r) => r.status).sort(), [201, 429]);
  const id = sent.find((r) => r.status === 201)!.body.id;
  await req(66001, '/api/admin/governance/open', { proposal_id: id });
  const votes = await Promise.all([1, 2].map(() => req(66003, '/api/governance/vote', { proposal_id: id, choice: 'for' })));
  assert.deepEqual(votes.map((r) => r.status).sort(), [200, 409]);

  await req(66002, '/api/settings', { hidden: true });
  const seen = (await req(66003, '/api/governance/proposals')).body.proposals[0];
  assert.equal(seen.author, 'Yashirin foydalanuvchi');
  assert.equal(seen.is_open, 1);
  assert.equal((await req(66002, '/api/governance/proposals')).body.proposals[0].author, 'U66002');

  await database.prepare("UPDATE governance_proposals SET voting_ends_at = '2000-01-01 00:00:00'").run();
  assert.equal((await req(66004, '/api/governance/vote', { proposal_id: id, choice: 'for' })).status, 409);
  assert.equal((await req(66004, '/api/governance/proposals')).body.proposals[0].is_open, 0);
});

test('setup links the bot without manual secrets and the webhook accepts it', async () => {
  const env: any = { DB: d1(), TELEGRAM_BOT_TOKEN: TOKEN };
  const calls: any[] = [];
  const original = globalThis.fetch;
  globalThis.fetch = (async (url: any, init: any) => { calls.push({ url: String(url), body: JSON.parse(init.body) }); return new Response('{"ok":true}'); }) as any;
  try {
    assert.equal((await worker.fetch(new Request('https://x.dev/setup'), env)).status, 200);
  } finally {
    globalThis.fetch = original;
  }
  assert.equal(calls[0].body.url, 'https://x.dev/telegram/webhook');
  const res = await worker.fetch(new Request('https://x.dev/telegram/webhook', {
    method: 'POST', headers: { 'x-telegram-bot-api-secret-token': calls[0].body.secret_token },
    body: JSON.stringify({ message: { text: '/start', chat: { id: 5, type: 'private' } } }),
  }), env);
  assert.equal((await res.json() as any).reply_markup.inline_keyboard[0][0].web_app.url, 'https://x.dev');
});

test('campaign dates work in SQLite "YYYY-MM-DD HH:MM:SS" form', async () => {
  const env: any = { DB: d1(), TELEGRAM_BOT_TOKEN: TOKEN };
  const call = async (path: string, body?: unknown) => {
    const res = await worker.fetch(new Request(`https://x.dev${path}`, {
      method: body === undefined ? 'GET' : 'POST',
      headers: { authorization: `tma ${initData(7)}` },
      body: body === undefined ? undefined : JSON.stringify(body),
    }), env);
    return { status: res.status, body: await res.json() as any };
  };
  await call('/api/me');
  const add = (id: string, from: string, to: string) => env.DB.prepare(
    `INSERT INTO campaigns (id, title, status, starts_at, ends_at) VALUES (?1, ?1, 'active', datetime('now', ?2), datetime('now', ?3))`).bind(id, from, to).run();
  await add('live', '-1 minute', '+1 minute');
  await add('future', '+1 minute', '+2 minutes');
  await add('over', '-2 minutes', '-1 minute');
  assert.deepEqual((await call('/api/campaigns')).body.map((c: any) => c.id), ['live']);
  assert.equal((await call('/api/campaigns/detail?id=live')).status, 200);
  assert.equal((await call('/api/campaigns/join', { id: 'future' })).status, 409);
  assert.equal((await call('/api/campaigns/join', { id: 'live' })).status, 201);
});

test('boss rewards need an opened egg and obey the tap rate', async () => {
  const call = app(), me = initData(900);
  const sync = (taps: number) => call('/api/boss/sync', me, { taps });
  assert.equal((await sync(50)).status, 400);
  await call('/api/game/open-egg', me, {});
  // Just opened: only about 2-3 seconds of taps are believed.
  const res = (await sync(1000)).body;
  assert.ok(res.taps >= 20 && res.taps <= 30);
  assert.equal(res.reward, 0);
  assert.equal((await sync(-1)).status, 400);
});

test('boss pays every threshold exactly once', async () => {
  const call = app(), me = initData(901);
  await call('/api/game/open-egg', me, {});
  mock.timers.enable({ apis: ['Date'], now: Date.now() + 700_000 });
  try {
    const signed = initData(901);
    const first = await call('/api/boss/sync', signed, { taps: 5000 });
    assert.deepEqual(first.body, { taps: 1000, reward: 370 });
    assert.equal((await call('/api/boss/sync', signed, { taps: 1000 })).body.reward, 0);
  } finally { mock.timers.reset(); }
});

test('ranking cache is shared for a short time and cleared when privacy changes', async () => {
  const env: any = { DB: d1(), TELEGRAM_BOT_TOKEN: TOKEN, LEADERBOARD_CACHE_SECONDS: '60' };
  const call = async (path: string, id: number, body?: unknown) => (await worker.fetch(new Request(`https://x.dev${path}`, {
    method: body === undefined ? 'GET' : 'POST', headers: { authorization: `tma ${initData(id)}` },
    body: body === undefined ? undefined : JSON.stringify(body),
  }), env)).json() as any;
  await call('/api/game/open-egg', 1, {});
  assert.equal((await call('/api/leaderboard?type=weekly', 1)).length, 1);
  await call('/api/game/open-egg', 2, {});
  const cached = await call('/api/leaderboard?type=weekly', 2);
  assert.equal(cached.length, 1);
  assert.equal(cached[0].me, false);
  await call('/api/settings', 1, { hidden: true });
  const fresh = await call('/api/leaderboard?type=weekly', 2);
  assert.deepEqual(fresh.map((r: any) => r.name), ['U2']);
});

test('bot menu shows the player card and weekly top', async () => {
  const env: any = { DB: d1(), TELEGRAM_BOT_TOKEN: TOKEN, TELEGRAM_WEBHOOK_SECRET: 's3cret', MINI_APP_URL: 'https://t.me/bot/app' };
  const send = async (text: string) => (await worker.fetch(new Request('https://x.dev/telegram/webhook', {
    method: 'POST', headers: { 'x-telegram-bot-api-secret-token': 's3cret' },
    body: JSON.stringify({ message: { text, chat: { id: 9, type: 'private' }, from: { id: 9, language_code: 'uz' } } }),
  }), env)).json() as any;
  assert.match((await send('/profile')).text, /qahramon/);
  assert.doesNotMatch((await send('/invite')).text, /startapp/);
  await worker.fetch(new Request('https://x.dev/api/game/open-egg', { method: 'POST', headers: { authorization: `tma ${initData(9)}` }, body: '{}' }), env);
  assert.match((await send('Profil')).text, /50 GOLD/);
  assert.match((await send('/top')).text, /1\. U9 — 10 XP ◀/);
  assert.match((await send('/invite')).text, /startapp=ref_9/);
  assert.match((await send('/daily')).text, /ochilgan/);
});

test('referral works with a plain web address: the bot link binds the friend', async (ctx) => {
  ctx.mock.method(globalThis, 'fetch', async () => Response.json({ ok: true, result: { username: 'egg_bot' } }));
  const env: any = { DB: d1(), TELEGRAM_BOT_TOKEN: TOKEN, TELEGRAM_WEBHOOK_SECRET: 's3cret', MINI_APP_URL: 'https://egg.example.workers.dev' };
  const start = (id: number, text: string) => worker.fetch(new Request('https://x/telegram/webhook', {
    method: 'POST', headers: { 'x-telegram-bot-api-secret-token': 's3cret' },
    body: JSON.stringify({ message: { text, chat: { id, type: 'private' }, from: { id, first_name: 'U' + id } } }),
  }), env);
  await start(1, '/start');
  await start(1, '/start ref_1'); // nobody can invite themselves
  await env.DB.prepare("INSERT OR IGNORE INTO users (telegram_id, first_name) VALUES (1, 'A')").run();
  await start(2, '/start ref_1');
  const row = await env.DB.prepare('SELECT referred_by FROM users WHERE telegram_id = 2').first();
  assert.equal(row.referred_by, 1);
  const invite: any = await (await start(1, '/invite')).json();
  assert.match(invite.text, /t\.me\/egg_bot\?start=ref_1/);
});

test('referral anti-farming: two egg days are required and daily payouts are capped', async () => {
  const database = d1();
  const env: any = { DB: database, TELEGRAM_BOT_TOKEN: TOKEN, MINI_APP_URL: 'https://t.me/bot/app' };
  const call = (auth: string, path: string, body?: unknown) => worker.fetch(new Request(`https://x.dev${path}`, {
    method: body === undefined ? 'GET' : 'POST', headers: { authorization: `tma ${auth}` },
    body: body === undefined ? undefined : JSON.stringify(body),
  }), env);
  const paid = () => database.prepare("SELECT COUNT(*) AS n FROM ledger WHERE user_id = 500 AND kind = 'ref_verified'").first<any>().then(r => r.n);
  await call(initData(500), '/api/me');
  for (let id = 501; id <= 512; id++) await call(initData(id, { startParam: 'ref_500' }), '/api/game/open-egg', {});
  assert.equal(await paid(), 0); // one day is not enough
  for (let id = 501; id <= 512; id++) {
    database.prepare("UPDATE ledger SET day = '2026-01-01', idem_key = 'old:' || user_id WHERE user_id = ? AND kind = 'egg'").bind(id).run();
    await call(initData(id), '/api/game/open-egg', {});
  }
  assert.equal(await paid(), 10);
});

test('bot commands: aliases, any case, own league and a share button', async () => {
  const env: any = { DB: d1(), TELEGRAM_BOT_TOKEN: TOKEN, TELEGRAM_WEBHOOK_SECRET: 's3cret', MINI_APP_URL: 'https://t.me/bot/app' };
  await worker.fetch(new Request('https://x/api/me', { headers: { authorization: `tma ${initData(9)}` } }), env);
  const send = async (text: string) => (await worker.fetch(new Request('https://x/telegram/webhook', {
    method: 'POST', headers: { 'x-telegram-bot-api-secret-token': 's3cret' },
    body: JSON.stringify({ message: { text, chat: { id: 9, type: 'private' }, from: { id: 9 } } }),
  }), env)).json() as Promise<any>;
  for (const text of ['/invite', '/REF', '/Referral extra words']) {
    const res = await send(text);
    assert.match(res.text, /startapp=ref_9/);
    assert.match(res.reply_markup.inline_keyboard[0][0].url, /t\.me\/share\/url/);
  }
  assert.match((await send('/league')).text, /\(0 XP\)/);
  assert.match((await send('/balance')).text, /GOLD/);
});

test('daily reminder: once a day, skips opened eggs, respects /stop and blocked bots', async (ctx) => {
  const sent: number[] = [];
  ctx.mock.method(globalThis, 'fetch', async (_url: string, init: any) => {
    const { chat_id } = JSON.parse(init.body);
    if (chat_id === 4) return Response.json({ ok: false, description: 'Forbidden: bot was blocked by the user' }, { status: 403 });
    sent.push(chat_id);
    return Response.json({ ok: true });
  });
  const env: any = { DB: d1(), TELEGRAM_BOT_TOKEN: TOKEN, TELEGRAM_WEBHOOK_SECRET: 's3cret', MINI_APP_URL: 'https://egg.example' };
  const api = (id: number, path: string, body?: unknown) => worker.fetch(new Request(`https://x.dev${path}`, {
    method: body === undefined ? 'GET' : 'POST', headers: { authorization: `tma ${initData(id)}` },
    body: body === undefined ? undefined : JSON.stringify(body),
  }), env);
  const say = (id: number, text: string) => worker.fetch(new Request('https://x/telegram/webhook', {
    method: 'POST', headers: { 'x-telegram-bot-api-secret-token': 's3cret' },
    body: JSON.stringify({ message: { text, chat: { id, type: 'private' }, from: { id } } }),
  }), env);
  for (const id of [1, 2, 3, 4]) await api(id, '/api/me');
  await api(2, '/api/game/open-egg', {});
  await say(3, '/stop');
  await say(3, '/start'); // /start must not undo the player's choice
  sent.length = 0; // /start sends its own card; count reminders only
  await worker.scheduled(null, env);
  await worker.scheduled(null, env);
  assert.deepEqual(sent, [1]);
  assert.equal((await env.DB.prepare('SELECT off FROM reminders WHERE user_id = 4').first()).off, 2);
});

test('Echo Hunt: signal is found once per day, lore is server-side, no rewards', async () => {
  const call = app();
  assert.equal((await call('/api/echo')).status, 401);
  const status = await call('/api/echo', initData(20));
  assert.equal(status.status, 200);
  assert.equal(status.body.found, false);
  assert.equal(status.body.lore, null, 'lore must stay hidden until the signal is found');
  const before = await call('/api/me', initData(20));
  const results = await Promise.all([1, 2, 3].map(() => call('/api/echo/find', initData(20), {})));
  assert.deepEqual(results.map((r) => r.status), [200, 200, 200]);
  assert.equal(results.filter((r) => r.body.created).length, 1, 'only one concurrent find may create the record');
  const lore = results[0].body.lore;
  assert.equal(typeof lore, 'string');
  assert.ok(results.every((r) => r.body.lore === lore), 'same day gives the same fragment');
  const after = await call('/api/echo', initData(20));
  assert.equal(after.body.found, true);
  assert.equal(after.body.lore, lore);
  const me = await call('/api/me', initData(20));
  assert.equal(me.body.gold, before.body.gold, 'echo must not pay GOLD');
  assert.equal(me.body.xp, before.body.xp, 'echo must not pay XP');
  assert.equal((await call('/api/echo', initData(21))).body.found, false, 'signal is per player');
});

test('o‘yin mukofoti: kuniga 5 raund, start siz mukofot yo‘q', async () => {
  const call = app(), me = initData(9901), game = (body: unknown) => call('/api/coins/game', me, body);
  assert.equal((await game({ game: 'dragon', score: 5 })).status, 409);
  const real = Date.now; let now = real(); Date.now = () => now;
  try {
    for (let i = 0; i < 6; i++) {
      const s = (await game({ game: 'dragon' })).body;
      if (i === 5) { assert.equal(s.locked, true); break; }
      now += 60_000;
      const r = (await game({ game: 'dragon', score: 999, bonus: 100 })).body;
      assert.equal(r.reward, 360);
    }
    assert.equal((await call('/api/leaderboard?type=games', me)).body[0].score, 1800);
    assert.equal((await call('/api/coins', me, { taps: 0 })).body.coins, 1800);
    // O'yin ♤: asosiy balansga tushadi, egg ligasi (total) ga emas, daraja esa o'yin ♤ dan.
    const wallet = (await call('/api/coins', me, { taps: 0 })).body;
    assert.equal(wallet.total, 0, 'game ♤ must not raise the egg league total');
    assert.equal(wallet.glvl ?? 1, 1, 'level stays 1 below 10 000 game ♤');
    const { path } = (await game({ card: '/9j/AAAA' })).body;
    assert.match(path, /^\/api\/story\/.+\.jpg$/);
  } finally { Date.now = real; }
});

test('tanga o‘tkazish: ikkala balans o‘zgaradi, total ham ko‘chadi, takror o‘tmaydi', async () => {
  const env: any = { DB: d1(), TELEGRAM_BOT_TOKEN: TOKEN };
  const call = async (user: number, path: string, body?: unknown) => (await worker.fetch(new Request(`https://x.dev${path}`, {
    method: body === undefined ? 'GET' : 'POST', headers: { authorization: `tma ${initData(user)}` }, body: body === undefined ? undefined : JSON.stringify(body) }), env)).json() as Promise<any>;
  for (const u of [801, 802]) { await call(u, '/api/me'); await call(u, '/api/coins', { taps: 0 }); }
  await env.DB.prepare("UPDATE coin_wallets SET data = json_set(data, '$.coins', 5000, '$.total', 5000, '$.tapDays', 2), total = 5000 WHERE user_id = 801").run();
  const send = (body: unknown) => call(801, '/api/coins/send', body);
  assert.equal((await send({ to: 802 })).name, 'U802');
  assert.equal((await send({ to: 802, amount: 9000, key: 'a' })).error, 'funds');
  assert.equal((await send({ to: 802, amount: 2000, key: 'b' })).coins, 3000);
  assert.equal((await send({ to: 802, amount: 2000, key: 'b' })).error, 'repeat');
  const other = await call(802, '/api/coins/send', {});
  assert.equal(other.coins, 2000);
  const rows = (await env.DB.prepare('SELECT user_id, total FROM coin_wallets ORDER BY user_id').all()).results;
  assert.deepEqual(rows.map((r: any) => r.total), [3000, 2000]);
  const war = (await env.DB.prepare("SELECT json_extract(data, '$.total') - json_extract(data, '$.base') AS s FROM coin_wallets ORDER BY user_id").all()).results;
  assert.equal(war[0].s, 3000);
  assert.equal(war[1].s, 0); // qabul qilingan tanga hissaga qo'shilmaydi
  assert.equal((await send({ to: 802, amount: 3000, key: 'c' })).coins, 0);
});

test('setup opens the command list for every user and clears admin-only command lists', async () => {
  const env: any = { DB: d1(), TELEGRAM_BOT_TOKEN: TOKEN, ADMIN_TELEGRAM_IDS: '42' };
  const calls: any[] = [];
  const original = globalThis.fetch;
  globalThis.fetch = (async (url: any, init: any) => { calls.push({ url: String(url), body: JSON.parse(init.body) }); return new Response('{"ok":true}'); }) as any;
  try {
    assert.equal((await worker.fetch(new Request('https://x.dev/setup'), env)).status, 200);
  } finally {
    globalThis.fetch = original;
  }
  const called = (name: string) => calls.filter(c => c.url.endsWith(`/${name}`));
  assert.ok(called('setMyCommands').some(c => c.body.scope?.type === 'all_private_chats'));
  assert.ok(called('setMyCommands').some(c => c.body.scope?.type === 'default' && c.body.language_code === 'uz'));
  assert.ok(called('deleteMyCommands').some(c => c.body.scope?.type === 'chat' && c.body.scope.chat_id === 42));
  assert.ok(called('setChatMenuButton').some(c => c.body.chat_id === undefined && c.body.menu_button?.type === 'commands'));
  assert.ok(called('setChatMenuButton').some(c => c.body.chat_id === 42 && c.body.menu_button?.type === 'commands'));
})

test('admin broadcast: only admins can queue it, one at a time, and every player gets it in batches', async () => {
  const database = d1();
  const env: any = { DB: database, TELEGRAM_BOT_TOKEN: TOKEN, ADMIN_TELEGRAM_IDS: '9901' };
  const req = async (id: number, path: string, body?: unknown) => {
    const res = await worker.fetch(new Request(`https://x.dev${path}`, {
      method: body === undefined ? 'GET' : 'POST',
      headers: { authorization: `tma ${initData(id)}` },
      body: body === undefined ? undefined : JSON.stringify(body),
    }), env);
    return { status: res.status, body: await res.json() as any };
  };
  await req(9901, '/api/me');
  for (let i = 1; i <= 45; i++) await database.prepare('INSERT INTO users (telegram_id, first_name) VALUES (?1, ?2)').bind(7000 + i, `p${i}`).run();
  assert.equal((await req(7001, '/api/admin/broadcast', { text: 'Salom' })).status, 403);
  assert.equal((await req(9901, '/api/admin/broadcast', { text: '   ' })).status, 400);
  assert.equal((await req(9901, '/api/admin/broadcast', { text: 'Salom' })).status, 200);
  assert.equal((await req(9901, '/api/admin/broadcast', { text: 'Ikkinchi' })).status, 409);
  const sent: number[] = [];
  const original = globalThis.fetch;
  globalThis.fetch = (async (_url: any, init: any) => { sent.push(JSON.parse(init.body).chat_id); return new Response('{"ok":true}'); }) as any;
  try {
    assert.equal(await sendBroadcast(env), true);
    assert.equal(sent.length, 40);
    assert.equal(await sendBroadcast(env), true);
    assert.equal(sent.length, 46);
    assert.equal(await sendBroadcast(env), false);
  } finally {
    globalThis.fetch = original;
  }
  assert.deepEqual(await req(9901, '/api/admin/broadcast'), { status: 200, body: { id: 1, sent: 46, failed: 0, done: 1 } });
});

test('league names: Telegram username is optional, only the owner sets it, others only see it', async () => {
  const env: any = { DB: d1(), TELEGRAM_BOT_TOKEN: TOKEN, MINI_APP_URL: 'https://t.me/bot/app' };
  const call = async (user: number, path: string, body?: unknown) => {
    const res = await worker.fetch(new Request(`https://x.dev${path}`, {
      method: body === undefined ? 'GET' : 'POST', headers: { authorization: `tma ${initData(user)}` }, body: body === undefined ? undefined : JSON.stringify(body) }), env);
    return { status: res.status, body: await res.json() as any };
  };
  for (const u of [801, 802]) { await call(u, '/api/me'); await call(u, '/api/coins', { taps: 0 }); }
  const row = (rows: any[], name: string) => rows.find((r) => r.name === name);

  // Optional: nothing is set at first.
  assert.equal((await call(801, '/api/me')).body.contact, null);

  // Strict format: 5–32 chars, letter first, letters/digits/_ only. A leading @ is accepted and dropped.
  assert.equal((await call(801, '/api/contact', { username: '1bad_name' })).status, 400);
  assert.equal((await call(801, '/api/contact', { username: 'ab' })).status, 400);
  assert.equal((await call(801, '/api/contact', { username: 'bad name!' })).status, 400);
  assert.equal((await call(801, '/api/contact', { username: 42 })).status, 400);
  assert.equal((await call(801, '/api/contact', { username: '@Ali_Coin' })).body.contact, 'Ali_Coin');
  assert.equal((await call(801, '/api/me')).body.contact, 'Ali_Coin');

  // Others see the username in the league, and their own row is flagged as "me".
  let league = (await call(802, '/api/coins/league')).body;
  assert.equal(row(league.rows, 'U801').contact, 'Ali_Coin');
  assert.equal(row(league.rows, 'U801').me, false);
  assert.equal(row(league.rows, 'U802').me, true);
  assert.equal(row(league.rows, 'U802').contact, null);
  assert.equal(league.contact, null);

  // The owner can change only their own username: user 802 writing does not touch 801.
  assert.equal((await call(802, '/api/contact', { username: 'Bob_Test' })).body.contact, 'Bob_Test');
  league = (await call(801, '/api/coins/league')).body;
  assert.equal(row(league.rows, 'U801').contact, 'Ali_Coin');
  assert.equal(row(league.rows, 'U802').contact, 'Bob_Test');
  assert.equal(league.contact, 'Ali_Coin');

  // Clearing works and nothing is shown for the player afterwards. Telegram IDs never leave the server.
  assert.equal((await call(801, '/api/contact', { username: '' })).body.contact, null);
  league = (await call(802, '/api/coins/league')).body;
  assert.equal(row(league.rows, 'U801').contact, null);
  assert.equal(JSON.stringify(league).includes('"id"'), false, 'league must not carry Telegram IDs');
});
