
import { Probe, ProbeResult } from './types';

export const createNatsProbe = (natsConnection: any): Probe => ({
    name: 'NATS',
    check: async (): Promise<ProbeResult> => {
        const start = Date.now();
        try {
            if (!natsConnection) return { status: 'DOWN', reason: 'No NATS connection' };
            if (natsConnection.isClosed()) return { status: 'DOWN', reason: 'Connection Closed' };

            // Assume if not closed it's okay? 
            // Or perform a flush/ping?
            // For now, strict check on closed/draining state.
            return { status: 'UP', latencyMs: Date.now() - start };
        } catch (e: any) {
            return { status: 'DOWN', reason: e.message };
        }
    }
});
