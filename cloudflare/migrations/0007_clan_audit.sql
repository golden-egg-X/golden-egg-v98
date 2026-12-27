-- Append-only clan audit trail. Rows are removed only when the clan itself is disbanded
-- (ON DELETE CASCADE), so the trail covers a clan's life while it exists.
CREATE TABLE IF NOT EXISTS clan_audit_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  clan_id INTEGER NOT NULL REFERENCES clans(id) ON DELETE CASCADE,
  actor_user_id INTEGER NOT NULL REFERENCES users(telegram_id),
  target_user_id INTEGER REFERENCES users(telegram_id),
  action TEXT NOT NULL CHECK (action IN ('created', 'joined', 'left', 'kicked')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_clan_audit_clan_time ON clan_audit_logs(clan_id, id);
