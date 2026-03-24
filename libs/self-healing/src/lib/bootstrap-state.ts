import { Logger } from '@platform/observability';

const logger = new Logger('Self-Healing');

export type SystemState =
    | 'INIT'
    | 'HEALTHY'
    | 'DEGRADED_DB'
    | 'DEGRADED_KAFKA'
    | 'DEGRADED_NATS'
    | 'READ_ONLY'
    | 'CRITICAL_FAILURE';

export interface BootstrapStateData {
    state: SystemState;
    lastCheck: string;
    degradedServices: string[];
    reasons: string[];
    uptime: number;
}

class BootstrapStateStore {
    private currentState: SystemState = 'INIT';
    private degradedServices: Set<string> = new Set();
    private reasons: string[] = [];
    private startTime: number = Date.now();

    getState(): SystemState {
        return this.currentState;
    }

    getDetails(): BootstrapStateData {
        return {
            state: this.currentState,
            lastCheck: new Date().toISOString(),
            degradedServices: Array.from(this.degradedServices),
            reasons: this.reasons,
            uptime: Math.floor((Date.now() - this.startTime) / 1000)
        };
    }

    setState(newState: SystemState, reason?: string) {
        if (this.currentState !== newState) {
            logger.info(`State Transition: ${this.currentState} -> ${newState}`, { reason: reason || 'N/A' });
            this.currentState = newState;
        }
        if (reason) {
            this.reasons.push(`[${new Date().toISOString()}] ${reason}`);
            // Keep log valid size
            if (this.reasons.length > 50) this.reasons.shift();
        }
    }

    reportFailure(service: 'DB' | 'KAFKA' | 'NATS', reason: string) {
        this.degradedServices.add(service);
        this.reasons.push(reason);
        this.recalculateState();
    }

    reportRecovery(service: 'DB' | 'KAFKA' | 'NATS') {
        if (this.degradedServices.has(service)) {
            logger.info(`Recovery Detected: ${service}`);
            this.degradedServices.delete(service);
            this.recalculateState();
        }
    }

    private recalculateState() {
        if (this.degradedServices.size === 0) {
            this.setState('HEALTHY', 'All services recovered');
            return;
        }

        if (this.degradedServices.has('DB')) {
            this.setState('READ_ONLY', 'Database down, allowing read-only traffic if possible or failing fast');
            // If DB is crucial, maybe CRITICAL? But requirement says READ_ONLY
            return;
        }

        if (this.degradedServices.has('KAFKA')) {
            this.setState('DEGRADED_KAFKA', 'Kafka down, disabling event production');
            return;
        }

        if (this.degradedServices.has('NATS')) {
            this.setState('DEGRADED_NATS', 'NATS down, disabling real-time signals');
            return;
        }
    }

    isHealthy(): boolean {
        return this.currentState === 'HEALTHY';
    }

    isReadOnly(): boolean {
        return this.currentState === 'READ_ONLY' || this.currentState === 'DEGRADED_DB';
    }
}

export const BootstrapState = new BootstrapStateStore();
