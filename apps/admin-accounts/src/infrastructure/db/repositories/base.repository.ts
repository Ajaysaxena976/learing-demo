import { PoolClient } from 'pg';
import { getDb } from '../connection';

/**
 * REBUILD GUARANTEE:
 * This repository is designed to be idempotent. 
 * All writes must ensure that re-processing the same Kafka event 
 * results in the same state (duplicate protection via primary keys or event IDs).
 */
export class BaseRepository {
  protected pool = getDb();

  /**
   * Executes a series of queries within a single transaction.
   * Perfect for Domain Write + Outbox Append.
   */
  async withTransaction<T>(worker: (client: PoolClient) => Promise<T>): Promise<T> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      const result = await worker(client);
      await client.query('COMMIT');
      return result;
    } catch (e) {
      await client.query('ROLLBACK');
      throw e;
    } finally {
      client.release();
    }
  }

  async healthCheck() {
    const res = await this.pool.query('SELECT NOW()');
    return res.rows[0];
  }
}
