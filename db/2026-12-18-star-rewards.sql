CREATE TABLE IF NOT EXISTS star_rewards (
    user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    github_id INTEGER UNIQUE,
    state_hash TEXT,
    state_until INTEGER,
    code_hash TEXT,
    code_until INTEGER,
    next_send_at INTEGER DEFAULT 0 NOT NULL,
    sent_at INTEGER,
    redeemed_at INTEGER
);
