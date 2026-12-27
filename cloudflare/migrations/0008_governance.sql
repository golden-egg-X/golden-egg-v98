-- Early community governance. This is an off-chain consultative poll, not token voting.
CREATE TABLE IF NOT EXISTS governance_proposals (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL CHECK (length(title) BETWEEN 8 AND 100),
  description TEXT NOT NULL CHECK (length(description) BETWEEN 30 AND 2000),
  category TEXT NOT NULL CHECK (category IN ('product', 'community', 'ecosystem', 'treasury_policy')),
  status TEXT NOT NULL DEFAULT 'discussion' CHECK (status IN ('discussion', 'voting', 'closed', 'cancelled')),
  created_by INTEGER NOT NULL REFERENCES users(telegram_id),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  voting_starts_at TEXT,
  voting_ends_at TEXT,
  closed_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_governance_status_created ON governance_proposals(status, created_at DESC);
CREATE TABLE IF NOT EXISTS governance_votes (
  proposal_id INTEGER NOT NULL REFERENCES governance_proposals(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(telegram_id) ON DELETE CASCADE,
  choice TEXT NOT NULL CHECK (choice IN ('for', 'against', 'abstain')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (proposal_id, user_id)
);
CREATE INDEX IF NOT EXISTS idx_governance_votes_proposal ON governance_votes(proposal_id, choice);
