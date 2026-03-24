-- MASTER DR AUDIT LOG
-- This table receives EVERY event from Kafka via the DR Service
-- It is the ultimate source of truth for replay.

CREATE TABLE IF NOT EXISTS audit_events (
    event_id UUID PRIMARY KEY,
    topic TEXT NOT NULL,
    event_type TEXT NOT NULL,
    producer TEXT NOT NULL,
    payload JSONB NOT NULL,
    occurred_at TIMESTAMP NOT NULL,
    recorded_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_audit_topic_time ON audit_events(topic, occurred_at);
CREATE INDEX idx_audit_global_time ON audit_events(occurred_at);

-- Replay Checkpoints
CREATE TABLE IF NOT EXISTS replay_checkpoints (
    service_name TEXT PRIMARY KEY,
    last_processed_event_id UUID,
    last_processed_time TIMESTAMP
);
