-- Read Model: User Reports
CREATE TABLE IF NOT EXISTS report_users (
    user_id UUID PRIMARY KEY,
    email TEXT,
    registration_date TIMESTAMP,
    wallet_balance DECIMAL(15, 2),
    xp_earned BIGINT,
    courses_completed INTEGER DEFAULT 0,
    last_login TIMESTAMP
);

-- Read Model: System Financials
CREATE TABLE IF NOT EXISTS report_system_financials (
    day DATE PRIMARY KEY,
    total_minted DECIMAL(20, 2),
    total_burned DECIMAL(20, 2),
    total_transaction_volume DECIMAL(20, 2),
    total_rewards_distributed DECIMAL(20, 2)
);
