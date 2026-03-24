-- Projection: Wallet Balance (Read Only)
CREATE TABLE IF NOT EXISTS view_wallet_balances (
    user_id UUID PRIMARY KEY,
    balance DECIMAL(15, 2) NOT NULL DEFAULT 0,
    currency TEXT NOT NULL DEFAULT 'MGM',
    updated_at TIMESTAMP NOT NULL
);
