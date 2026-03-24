import { connect, NatsConnection, JSONCodec, Subscription, Msg, ConnectionOptions } from 'nats';
import { Logger } from '@platform/observability';

const jc = JSONCodec();

export interface NatsConfig extends Partial<ConnectionOptions> {
    servers: string | string[];
    name?: string;
}

/**
 * NatsManager provides a high-level wrapper around the NATS client.
 * It handles connection management, generic publish/subscribe, and request/reply patterns.
 */
export class NatsManager {
    private connection: NatsConnection | null = null;
    private subscriptions: Subscription[] = [];
    private logger: Logger;
    private isClosing = false;

    constructor(private config: NatsConfig, logger?: Logger) {
        this.logger = logger || new Logger('NATS');
    }

    /**
     * Ensures a connection to NATS is established and returns it.
     */
    async getConnection(): Promise<NatsConnection> {
        if (this.isClosing) {
            throw new Error('NATS manager is closing');
        }

        if (!this.connection) {
            try {
                const { servers, name, ...otherConfig } = this.config;
                this.connection = await connect({
                    servers,
                    name: name || 'magnum-service',
                    reconnect: true,
                    maxReconnectAttempts: -1, // Unlimited
                    waitOnFirstConnect: true,
                    ...otherConfig
                });

                this.logger.info(`NATS connected to ${Array.isArray(servers) ? servers.join(',') : servers}`);

                // Connection monitoring
                (async () => {
                    for await (const s of this.connection!.status()) {
                        this.logger.info(`NATS status: ${s.type} ${s.data || ''}`);
                    }
                })().catch();

                this.connection.closed().then((err) => {
                    if (err) {
                        this.logger.error(`NATS connection closed with error: ${err.message}`);
                    } else {
                        this.logger.info('NATS connection closed gracefully');
                    }
                    this.connection = null;
                });
            } catch (err: any) {
                this.logger.error(`Failed to connect to NATS: ${err.message}`);
                throw err;
            }
        }
        return this.connection;
    }

    /**
     * Publishes a message to a subject.
     */
    async publish<T = any>(subject: string, data: T): Promise<void> {
        const nc = await this.getConnection();
        nc.publish(subject, jc.encode(data));
    }

    /**
     * Subscribes to a subject with a callback.
     * Messages are automatically decoded from JSON.
     */
    async subscribe<T = any>(subject: string, callback: (data: T, msg: Msg) => void | Promise<void>): Promise<Subscription> {
        const nc = await this.getConnection();
        const sub = nc.subscribe(subject);
        this.subscriptions.push(sub);

        (async () => {
            for await (const m of sub) {
                try {
                    const data = jc.decode(m.data) as T;
                    await callback(data, m);
                } catch (err: any) {
                    this.logger.error(`Error processing NATS message on ${subject}: ${err.message}`);
                }
            }
        })();

        return sub;
    }

    /**
     * Sends a request and waits for a response.
     */
    async request<TRequest = any, TResponse = any>(subject: string, data: TRequest, timeout = 5000): Promise<TResponse> {
        const nc = await this.getConnection();
        try {
            const msg = await nc.request(subject, jc.encode(data), { timeout });
            return jc.decode(msg.data) as TResponse;
        } catch (err: any) {
            this.logger.error(`NATS request failed on ${subject}: ${err.message}`);
            throw err;
        }
    }

    /**
     * Checks if the NATS connection is currently established.
     */
    async isHealthy(): Promise<boolean> {
        if (!this.connection) return false;
        // Verify connection is not closed and is responding
        try {
            await this.connection.flush();
            return true;
        } catch {
            return false;
        }
    }

    /**
     * Gracefully closes the NATS connection and drains all subscriptions.
     */
    async close(): Promise<void> {
        this.isClosing = true;
        if (this.connection) {
            this.logger.info('Closing NATS connection...');
            try {
                // Drain ensures all in-flight messages are processed before closing
                await this.connection.drain();
                this.logger.info('NATS connection drained and closed');
            } catch (err: any) {
                this.logger.error(`Error during NATS shutdown: ${err.message}`);
                await this.connection.close();
            } finally {
                this.connection = null;
                this.isClosing = false;
            }
        }
    }
}
