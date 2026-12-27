CREATE TABLE IF NOT EXISTS game_profile (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  username TEXT NOT NULL DEFAULT 'Guest',
  gold INTEGER NOT NULL DEFAULT 1200 CHECK (gold >= 0),
  xp INTEGER NOT NULL DEFAULT 80 CHECK (xp >= 0),
  level INTEGER NOT NULL DEFAULT 1 CHECK (level >= 1),
  referrals INTEGER NOT NULL DEFAULT 0 CHECK (referrals >= 0)
);

CREATE TABLE IF NOT EXISTS egg_claims (
  claim_day TEXT PRIMARY KEY,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT OR IGNORE INTO game_profile (id, username, gold, xp, level, referrals)
VALUES (1, 'Guest', 1200, 80, 1, 0);
