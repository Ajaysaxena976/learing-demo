import { BaseRepository } from './BaseRepository';

export interface OutboxEntry {
  aggregateType: string;
  aggregateId: string;
  eventType: string;
  payload: any;
}

export class OutboxRepository extends BaseRepository {
  async save(entry: OutboxEntry, tx?: any): Promise<void> {
    const client = tx || this.prisma;
    
    await client.outbox.create({
      data: {
        aggregate_type: entry.aggregateType,
        aggregate_id: entry.aggregateId,
        event_type: entry.eventType,
        payload: entry.payload,
        published: false
      }
    });
  }
}
