-- OUTBOX PATTERN: MANDATORY FOR SYSTEM RELIABILITY
-- Ensure event-sending is atomic with domain changes.
CREATE TABLE IF NOT EXISTS outbox (
    id UUID PRIMARY KEY,
    aggregate_type TEXT NOT NULL,
    aggregate_id UUID NOT NULL,
    event_type TEXT NOT NULL,
    payload JSONB NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    published BOOLEAN DEFAULT FALSE
);

CREATE INDEX IF NOT EXISTS idx_outbox_published ON outbox(published, created_at);

-- COMMENT: Rebuild Guarantee
-- If this database is dropped, Kafka replay will re-populate 
-- secondary tables, but the Outbox is primarily for initial emission.
