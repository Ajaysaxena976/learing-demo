-- CONSUMER META DATA: IDEMPOTENCY TRACKING
-- Stores the points up to which Kafka events have been processed.
-- REQUIRED for Replay/DR logic.
CREATE TABLE IF NOT EXISTS consumer_offsets (
    consumer_group TEXT NOT NULL,
    topic TEXT NOT NULL,
    partition INTEGER NOT NULL,
    offset_val BIGINT NOT NULL,
    updated_at TIMESTAMP DEFAULT NOW(),
    PRIMARY KEY (consumer_group, topic, partition)
);

-- COMMENT: Rebuild Guarantee
-- Resetting these offsets to 0 triggers a full database rebuild 
-- from Kafka's historical log.
