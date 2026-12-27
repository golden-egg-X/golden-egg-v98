-- Clans MVP. Defaults (max 20 members, one clan per user, owner must remove members
-- before leaving) are PROPOSED defaults pending owner approval; see docs/FEATURE_STATUS.md.
CREATE TABLE IF NOT EXISTS clans (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE CHECK (length(name) BETWEEN 3 AND 24),
  invite_code TEXT NOT NULL UNIQUE CHECK (length(invite_code) = 8),
  max_members INTEGER NOT NULL DEFAULT 20 CHECK (max_members BETWEEN 2 AND 50),
  created_by INTEGER NOT NULL REFERENCES users(telegram_id),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
-- id is a separate key so the moderation reference never equals a Telegram ID.
CREATE TABLE IF NOT EXISTS clan_members (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL UNIQUE REFERENCES users(telegram_id) ON DELETE CASCADE,
  clan_id INTEGER NOT NULL REFERENCES clans(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('owner', 'member')),
  joined_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_clan_members_clan ON clan_members(clan_id);
