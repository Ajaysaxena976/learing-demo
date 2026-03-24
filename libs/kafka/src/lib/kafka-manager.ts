import { Kafka, Producer, Consumer, logLevel } from 'kafkajs';
import * as net from 'net';
import { Logger } from '@platform/observability'; // Keeping this as it's used later in the file

const logger = new Logger('Kafka'); // Keeping this as it's used later in the file
process.env['KAFKAJS_NO_PARTITIONER_WARNING'] = '1'; // Keeping this as it's not explicitly removed

export interface KafkaConfig {
    clientId: string;
    brokers: string[];
}

export class KafkaManager {
    private kafka: Kafka;
    private producer: Producer | null = null;
    private consumers: Consumer[] = [];

    constructor(private config: KafkaConfig) {
        console.log(`[KafkaManager] Initializing for ${this.config.brokers} with NUCLEAR Socket Redirection`);

        const remoteIp = '18.190.22.131';

        this.kafka = new Kafka({
            clientId: this.config.clientId,
            brokers: this.config.brokers,
            logLevel: logLevel.ERROR,
            connectionTimeout: 10000,
            authenticationTimeout: 10000,
            retry: {
                initialRetryTime: 300,
                retries: 10,
                maxRetryTime: 30000
            },
            // NUCLEAR FIX: Manually redirect any 'localhost' metadata back to the remote IP
            socketFactory: ({ host, port, ssl, onConnect }: any) => {
                const targetHost = (host === 'localhost' || host === '127.0.0.1') ? remoteIp : host;
                return net.connect({ host: targetHost, port, ...ssl }, onConnect);
            }
        } as any);
    }

    getKafkaInstance() { return this.kafka; }

    async getProducer(): Promise<Producer> {
        if (!this.producer) {
            this.producer = this.kafka.producer();
            await this.producer.connect();
            logger.info(`Producer connected for ${this.config.clientId}`);
        }
        return this.producer;
    }

    async createConsumer(groupId: string): Promise<Consumer> {
        const consumer = this.kafka.consumer({ groupId });
        await consumer.connect();
        this.consumers.push(consumer);
        logger.info(`Consumer group ${groupId} connected`);
        return consumer;
    }

    async disconnect() {
        if (this.producer) await this.producer.disconnect();
        for (const consumer of this.consumers) {
            await consumer.disconnect();
        }
    }
}

/**
 * KafkaValidator
 * Placeholder for schema validation logic.
 * In a real production environment, this would use Zod, AJV, or a Schema Registry.
 */
export class KafkaValidator {
    static validate(eventType: string, payload: any): boolean {
        // Simple sanity check: must be a non-null object
        if (!payload || typeof payload !== 'object') {
            return false;
        }

        logger.info(`Validated event type: ${eventType}`);
        return true;
    }
}

export class KafkaProducer {
    private producer: Producer | null = null;
    constructor(producerOrName: Producer | string) {
        if (typeof producerOrName !== 'string') {
            this.producer = producerOrName;
        }
    }

    async send(topic: string, message: any) {
        if (!this.producer) {
            logger.info(`[Stub] Sending to ${topic}: ${JSON.stringify(message)}`);
            return;
        }
        await this.producer.send({
            topic,
            messages: [{ value: JSON.stringify(message) }]
        });
    }
}
