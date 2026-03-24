-- Domain: Wallets
CREATE TABLE IF NOT EXISTS wallets (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL UNIQUE, -- Owned by user, but foreign key NOT enforced across services
    balance DECIMAL(15, 2) NOT NULL DEFAULT 0,
    currency TEXT NOT NULL DEFAULT 'MGM',
    encrypted_private_key TEXT, -- SECURITY: ONLY stored here, NEVER sent to Kafka
    is_frozen BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Domain: Ledger (Immutable Log)
CREATE TABLE IF NOT EXISTS ledger_entries (
    id UUID PRIMARY KEY,
    wallet_id UUID NOT NULL REFERENCES wallets(id),
    amount DECIMAL(15, 2) NOT NULL,
    type TEXT NOT NULL, -- CREDIT, DEBIT
    reference_id UUID,
    created_at TIMESTAMP DEFAULT NOW()
);
