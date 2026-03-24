-- Projection: User Status (Read Only)
CREATE TABLE IF NOT EXISTS view_user_status (
    user_id UUID PRIMARY KEY,
    status TEXT NOT NULL, -- ACTIVE, SUSPENDED
    kyc_verified BOOLEAN DEFAULT FALSE
);
