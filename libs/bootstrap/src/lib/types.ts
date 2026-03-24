
export interface BootstrapConfig {
    serviceName: string;
    postgres: {
        pool: any; // Pool from 'pg'
        requiredTables?: string[];
    };
    kafka: {
        manager: any; // KafkaManager
        groupId: string;
        expectedTopics: string[];
    };
    nats?: {
        manager: any; // NatsManager
    };
    logger: any; // Logger
    env: {
        replayMode: boolean;
        skipProjections: boolean;
        timeoutMs: number;
        nodeEnv: string;
    };
}

export interface ServiceHealth {
    status: 'UP' | 'DOWN' | 'REPLAYING';
    details: {
        db: 'UP' | 'DOWN';
        kafka: 'UP' | 'DOWN';
        replay?: {
            current: number;
            target: number;
            bps: number;
        };
    };
}
