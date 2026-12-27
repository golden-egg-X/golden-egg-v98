-- Referral 2.0 query support. Activation is derived from server ledger days;
-- no client-supplied progress or multi-level recruitment rewards are stored.
CREATE INDEX IF NOT EXISTS idx_ledger_user_kind_day
  ON ledger(user_id, kind, day);
CREATE INDEX IF NOT EXISTS idx_users_referrer_created
  ON users(referred_by, created_at);
