-- Per-user accounts. Balances are always derived from the append-only ledger,
-- so a balance can never drift from its history.
CREATE TABLE IF NOT EXISTS users (
  telegram_id INTEGER PRIMARY KEY,
  first_name TEXT NOT NULL,
  username TEXT,
  referred_by INTEGER REFERENCES users(telegram_id),
  hidden INTEGER NOT NULL DEFAULT 0 CHECK (hidden IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK (referred_by IS NULL OR referred_by <> telegram_id)
);

CREATE TABLE IF NOT EXISTS ledger (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(telegram_id),
  idem_key TEXT NOT NULL UNIQUE,
  kind TEXT NOT NULL,
  gold INTEGER NOT NULL DEFAULT 0 CHECK (gold >= 0),
  xp INTEGER NOT NULL DEFAULT 0 CHECK (xp >= 0),
  day TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_ledger_user ON ledger(user_id, kind);
CREATE INDEX IF NOT EXISTS idx_ledger_day ON ledger(day);
CREATE INDEX IF NOT EXISTS idx_users_referrer ON users(referred_by);
