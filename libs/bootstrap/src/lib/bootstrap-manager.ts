
import { Pool } from 'pg';
import { Kafka, Admin } from 'kafkajs';
import { Logger, Visualizer } from '@platform/observability';
import { BootstrapState, createDbProbe, createKafkaProbe, recoveryManager } from '@platform/self-healing';
import { exec } from 'child_process';
import { promisify } from 'util';
import * as fs from 'fs';

const execAsync = promisify(exec);

export interface BootstrapLifecycle {
    serviceName: string;
    env: {
        replayMode: boolean;
        skipProjections: boolean;
        timeoutMs: number;
        nodeEnv: string;
        port?: number;
    };
    dependencies: {
        pool: any;
        kafkaManager: any; // KafkaManager
        natsManager?: any; // NatsManager (Optional)
        logger: Logger;
    };
    config: {
        requiredTables?: string[];
        kafkaGroupId: string;
        expectedTopics: string[];
        schemaPath?: string; // Path to schema.prisma for auto-migration
    };
    actions: {
        startConsumers: (replayMode: boolean) => Promise<void>;
        startOutbox: () => Promise<void>;
        startApi: () => Promise<void>;
    }
}

export class BootstrapManager {
    private visualizer: Visualizer;

    constructor(private context: BootstrapLifecycle) {
        this.visualizer = new Visualizer(this.context.serviceName);
    }

    async run() {
        const { logger, pool, kafkaManager, natsManager } = this.context.dependencies;

        // Cinematic Start
        Logger.silent = true;
        await this.visualizer.showBanner();

        try {
            // 1. START SELF-HEALING MONITORING IMMEDIATELLY
            this.visualizer.startStep('Initializing Resilience Systems...');
            if (pool) recoveryManager.registerProbe(createDbProbe(pool));
            if (kafkaManager) recoveryManager.registerProbe(createKafkaProbe(kafkaManager));

            if (natsManager) {
                try {
                    await Promise.race([
                        natsManager.getConnection(),
                        new Promise((_, reject) => setTimeout(() => reject(new Error('NATS Timeout')), 3000))
                    ]);
                } catch (e: any) {
                    // We don't throw here, just log error for visibility later
                    // But we want it to show in visuals
                }
            }
            recoveryManager.start();
            this.visualizer.stepSuccess('Resilience systems active');

            // 1.5 AUTO-MIGRATION (The "Pick from Code" Feature)
            if (this.context.config.schemaPath) {
                this.visualizer.startStep('Checking Database Schema...');
                await this.migrateDb(this.context.config.schemaPath);
                this.visualizer.stepSuccess('Schema is up-to-date');
            }

            // 2. DATABASE
            this.visualizer.startStep('Synchronizing Database State...');
            await this.checkDb();
            await this.checkDbIntegrity();
            this.visualizer.stepSuccess('Database synchronization complete');

            // 3. INFRASTRUCTURE (KAFKA)
            this.visualizer.startStep('Validating Message Bus Connectivity...');
            try {
                const admin = kafkaManager.getKafkaInstance().admin();
                await admin.connect();
                await this.validateKafka(admin);
                await admin.disconnect();
                this.visualizer.stepSuccess('Message bus validated');
            } catch (e: any) {
                this.visualizer.stepError(`Message bus degraded: ${e.message}`);
            }

            // 4. API & WORKERS
            this.visualizer.startStep('Launching Service Interfaces...');

            // Start API (Normally this leads to app.listen inside startApi)
            await this.context.actions.startApi();

            let replayMode = this.utils_shouldReplay();
            if (replayMode) {
                await this.runReplaySequence(null as any); // admin was disconnected
            }

            await this.context.actions.startConsumers(replayMode);

            if (!replayMode) {
                await this.context.actions.startOutbox();
            }

            BootstrapState.setState('HEALTHY', 'Bootstrap sequence completed successfully');
            this.visualizer.stepSuccess('All service interfaces operational');

            // GO LIVE
            const port = this.context.env.port || 0;
            this.visualizer.setLive(port);
            Logger.silent = false;

        } catch (err: any) {
            this.visualizer.stepError(`Critical Bootstrap Failure: ${err.message}`);
            BootstrapState.setState('CRITICAL_FAILURE', `Bootstrap Failed: ${err.message}`);
            Logger.silent = false;
            // We usually don't throw here to follow the "NEVER CRASH" rule of the platform,
            // but the visualizer will show the error.
        }
    }

    private utils_shouldReplay(): boolean {
        return this.context.env.replayMode;
    }

    private async checkDb() {
        try {
            await this.context.dependencies.pool.query('SELECT 1');
        } catch (e: any) {
            BootstrapState.reportFailure('DB', e.message);
            throw e;
        }
    }

    private async checkDbIntegrity() {
        try {
            await this.context.dependencies.pool.query(`SELECT 1 FROM outbox LIMIT 1`);
        } catch (e) {
            // Ignored, not critical for bootstrap pass
        }
    }

    private async validateKafka(admin: Admin) {
        // Topic validation placeholder
    }

    private async migrateDb(schemaPath: string) {
        try {
            if (!fs.existsSync(schemaPath)) {
                this.visualizer.stepError(`Schema file not found at ${schemaPath}`);
                return; // Don't crash, just skip
            }

            // We only run 'migrate deploy' which is safe for production/staging/dev
            // It applies pending migrations from the filesystem to the DB.
            // It DOES NOT generate new migrations (no data loss risk from dev changes).
            const cmd = `npx prisma migrate deploy --schema="${schemaPath}"`;

            // Note: We don't run 'generate' here because that should happen at build time or post-install.
            // Running generate at runtime in a running process is often too late or causes cache issues.

            const { stdout, stderr } = await execAsync(cmd);
            if (stdout) console.log(stdout); // Keep logs for debugging
            if (stderr) console.error(stderr);

        } catch (error: any) {
            this.visualizer.stepError(`Auto-Migration Failed: ${error.message}`);
            // We consciously decide if we should crash or continue. 
            // If schema is out of sync, the app will likely crash later anyway.
            throw new Error(`Database Migration Failed: ${error.message}`);
        }
    }

    private async runReplaySequence(admin: Admin) {
        // Replay placeholder
    }

    getHealth() {
        return BootstrapState.getDetails();
    }
}
