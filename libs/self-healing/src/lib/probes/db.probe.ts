
import { Probe, ProbeResult } from './types';

// Loose typing for the pool to avoid importing 'pg' directly if not needed, 
// but practically we expect a PG Pool-like object.
export const createDbProbe = (pool: any): Probe => ({
    name: 'DB',
    check: async (): Promise<ProbeResult> => {
        const start = Date.now();
        try {
            // Simple query
            if (!pool) return { status: 'DOWN', reason: 'No pool provided' };
            await pool.query('SELECT 1');
            return { status: 'UP', latencyMs: Date.now() - start };
        } catch (e: any) {
            return { status: 'DOWN', reason: e.message };
        }
    }
});
