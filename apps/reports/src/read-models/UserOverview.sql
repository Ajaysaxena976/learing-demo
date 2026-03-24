CREATE TABLE IF NOT EXISTS user_overviews (
    user_id UUID PRIMARY KEY,
    email VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    wallet_balance DECIMAL(10, 2) DEFAULT 0,
    total_xp INTEGER DEFAULT 0,
    courses_completed INTEGER DEFAULT 0,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_user_overviews_email ON user_overviews(email);
