import { PoolClient } from 'pg';
import { getDb } from '../connection';

export class OutboxRepository {
  /**
   * REBUILD GUARANTEE:
   * The outbox table ensures that events are captured exactly once 
   * during a domain transaction. Duplicate events are filtered later 
   * by the consumer using the unique event ID.
   */
  async appendEvent(event: {
    id: string;
    aggregate_type: string;
    aggregate_id: string;
    event_type: string;
    payload: any;
  }, client?: PoolClient) {
    const db = client || getDb();
    
    const query = `
      INSERT INTO outbox (id, aggregate_type, aggregate_id, event_type, payload, created_at)
      VALUES ($1, $2, $3, $4, $5, NOW())
      ON CONFLICT (id) DO NOTHING;
    `;

    await db.query(query, [
      event.id,
      event.aggregate_type,
      event.aggregate_id,
      event.event_type,
      JSON.stringify(event.payload)
    ]);
  }
}
