-- Growth foundation only: no API/UI is connected by this migration yet.
-- Keep event data minimal; define retention and deletion procedures before production.

CREATE TABLE IF NOT EXISTS campaigns (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'scheduled', 'active', 'completed', 'cancelled')),
  starts_at TEXT,
  ends_at TEXT,
  goal_count INTEGER CHECK (goal_count IS NULL OR goal_count >= 0),
  reward_budget_gold INTEGER NOT NULL DEFAULT 0 CHECK (reward_budget_gold >= 0),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_campaigns_status_dates
  ON campaigns(status, starts_at, ends_at);

CREATE TABLE IF NOT EXISTS campaign_participants (
  campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(telegram_id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'joined'
    CHECK (status IN ('joined', 'qualified', 'rewarded', 'disqualified', 'left')),
  joined_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  qualified_at TEXT,
  rewarded_at TEXT,
  PRIMARY KEY (campaign_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_campaign_participants_user
  ON campaign_participants(user_id, joined_at);

-- Allow-listed, privacy-conscious event telemetry. Do not store raw initData,
-- wallet secrets, message contents, or arbitrary personal data in properties_json.
CREATE TABLE IF NOT EXISTS product_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER REFERENCES users(telegram_id) ON DELETE SET NULL,
  event_name TEXT NOT NULL CHECK (event_name IN (
    'app_open', 'onboarding_completed', 'referral_link_shared',
    'campaign_viewed', 'campaign_joined', 'mission_completed',
    'wallet_connect_started', 'wallet_connected'
  )),
  source TEXT,
  properties_json TEXT NOT NULL DEFAULT '{}'
    CHECK (length(properties_json) <= 2000),
  occurred_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_product_events_name_time
  ON product_events(event_name, occurred_at);
CREATE INDEX IF NOT EXISTS idx_product_events_user_time
  ON product_events(user_id, occurred_at);

CREATE TABLE IF NOT EXISTS fraud_flags (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(telegram_id) ON DELETE CASCADE,
  reason_code TEXT NOT NULL,
  severity TEXT NOT NULL DEFAULT 'review'
    CHECK (severity IN ('low', 'review', 'high')),
  status TEXT NOT NULL DEFAULT 'open'
    CHECK (status IN ('open', 'reviewing', 'resolved', 'dismissed')),
  details_json TEXT NOT NULL DEFAULT '{}'
    CHECK (length(details_json) <= 2000),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  resolved_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_fraud_flags_status_time
  ON fraud_flags(status, severity, created_at);
CREATE INDEX IF NOT EXISTS idx_fraud_flags_user
  ON fraud_flags(user_id, created_at);
