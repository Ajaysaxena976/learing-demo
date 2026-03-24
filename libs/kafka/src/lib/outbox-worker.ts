import { Logger } from '@platform/observability';
import { Producer } from 'kafkajs';
import { KafkaValidator } from './kafka-manager';

// Define a minimal interface for what we need from Prisma Client
interface PrismaClientLike {
    $transaction<T>(fn: (tx: any) => Promise<T>, options?: { timeout: number }): Promise<T>;
    $queryRawUnsafe<T = any>(query: string, ...values: any[]): Promise<T>;
    $executeRawUnsafe(query: string, ...values: any[]): Promise<number>;
    $connect(): Promise<void>;
    $disconnect(): Promise<void>;
}

export interface OutboxMessage {
    id: string;
    aggregate_type: string;
    aggregate_id: string;
    event_type: string;
    payload: any;
    created_at: Date;
}

export class OutboxWorker {
    private isRunning = false;
    private interval = 1000;
    private maxBatchSize = 100;
    private retryCount = 0;
    private maxRetries = 5;
    private baseBackoff = 1000;
    private logger!: Logger;

    constructor(
        private serviceName: string,
        private prisma: PrismaClientLike,
        private producer: Producer
    ) { }

    async start() {
        this.isRunning = true;
        this.logger = new Logger(`${this.serviceName}-outbox`);
        if (this.logger.info) {
            this.logger.info(`[Outbox] Worker for ${this.serviceName} started`);
        } else {
            console.log(`[Outbox] Worker for ${this.serviceName} started`);
        }
        this.run();
    }

    stop() {
        this.isRunning = false;
    }

    private async run() {
        while (this.isRunning) {
            try {
                const processedCount = await this.processOutbox();

                // If we processed messages, don't wait for the full interval
                const delay = processedCount > 0 ? 100 : this.interval + this.getBackoff();

                if (processedCount > 0) {
                    this.retryCount = 0; // Reset metrics on success
                }

                await new Promise(resolve => setTimeout(resolve, delay));
            } catch (error) {
                this.retryCount++;
                this.logger.error(`[Outbox Critical] ${this.serviceName} failure (Attempt ${this.retryCount}):`, error);

                const backoff = Math.min(this.baseBackoff * Math.pow(2, this.retryCount), 30000);
                await new Promise(resolve => setTimeout(resolve, backoff));
            }
        }
    }

    private getBackoff(): number {
        return this.retryCount > 0 ? Math.min(this.baseBackoff * Math.pow(2, this.retryCount), 5000) : 0;
    }

    private async processOutbox(): Promise<number> {
        // Use Prisma Interactive Transaction
        // We cast to 'any' for the tx because the interface is generic, but runtime it works
        return await this.prisma.$transaction(async (tx: any) => {
            /**
            * RELIABILITY: SELECT FOR UPDATE SKIP LOCKED
            * This ensures that multiple workers (if scaled) don't process the same row.
            */
            const rows = await tx.$queryRawUnsafe(`
                SELECT id, aggregate_type, aggregate_id, event_type, payload, created_at
                FROM outbox
                WHERE published = FALSE
                ORDER BY created_at ASC
                LIMIT $1
                FOR UPDATE SKIP LOCKED
            `, this.maxBatchSize) as OutboxMessage[];

            if (rows.length === 0) {
                // MONITORING: Check for "stuck" rows
                const stuckCheck = await tx.$queryRawUnsafe(`
                    SELECT count(*) as count FROM outbox 
                    WHERE published = FALSE AND created_at < NOW() - INTERVAL '5 minutes'
                `) as any[];

                // BigInt generic handling
                const stuckCount = Number(stuckCheck[0]?.count || 0);

                if (stuckCount > 0) {
                    this.logger.warn(`[Outbox Alert] ${this.serviceName} has ${stuckCount} stuck rows!`);
                }
                return 0;
            }

            for (const msg of rows) {
                // 1. Validate the contract
                if (!KafkaValidator.validate(msg.event_type, msg.payload)) {
                    this.logger.error(`[Outbox] Contract violation for event ${msg.id}. Marking as failed.`);

                    await tx.$executeRawUnsafe(
                        'UPDATE outbox SET published = TRUE, metadata = jsonb_set(COALESCE(metadata, \'{}\'), \'{error}\', \'"Invalid Schema"\') WHERE id = $1',
                        msg.id
                    );
                    continue;
                }

                // 2. Construct the standard Magnum Event Envelope
                const event = {
                    eventId: msg.id,
                    eventType: msg.event_type,
                    eventVersion: 1,
                    occurredAt: new Date(msg.created_at).toISOString(),
                    producer: this.serviceName,
                    aggregateId: msg.aggregate_id,
                    payload: msg.payload
                };

                // 3. Kafka Publishing
                await this.producer.send({
                    topic: `${msg.aggregate_type.toLowerCase()}-events`,
                    messages: [{
                        key: msg.aggregate_id,
                        value: JSON.stringify(event),
                        headers: {
                            'x-magnum-event-id': msg.id,
                            'x-magnum-producer': this.serviceName
                        }
                    }],
                });

                // 4. Atomic Update
                await tx.$executeRawUnsafe('UPDATE outbox SET published = TRUE WHERE id = $1', msg.id);
            }

            return rows.length;
        }, {
            timeout: 20000 // 20s timeout for the batch
        });
    }
}
