import { Kafka } from 'kafkajs';
// import { Pool } from 'pg'; // Optional, using generic for flexibility

export class HealthCheck {
    constructor(
        private db?: any,
        private kafka?: Kafka
    ) { }

    async getStatus() {
        const details: any = {};
        let isHealthy = true;

        if (this.db) {
            try {
                if (typeof this.db.$queryRawUnsafe === 'function') {
                    // Prisma
                    await this.db.$queryRawUnsafe('SELECT 1');
                } else if (typeof this.db.query === 'function') {
                    // PG Pool
                    await this.db.query('SELECT 1');
                } else {
                    // Fallback/Unknown
                    //  throw new Error('Unknown DB client');
                }
                details.database = 'UP';
            } catch (e) {
                details.database = 'DOWN';
                isHealthy = false;
            }
        }

        if (this.kafka) {
            try {
                const admin = this.kafka.admin();
                await admin.connect();
                await admin.listTopics(); // Actually do something to check health
                await admin.disconnect();
                details.kafka = 'UP';
            } catch (e) {
                details.kafka = 'DOWN';
                isHealthy = false;
            }
        }

        return {
            status: isHealthy ? 'UP' : 'DOWN',
            timestamp: new Date().toISOString(),
            components: details
        };
    }
}
