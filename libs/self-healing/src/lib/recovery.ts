
import { BootstrapState } from './bootstrap-state';
import { Probe } from './probes/types';

export class RecoveryManager {
    private probes: Probe[] = [];
    private interval: NodeJS.Timeout | null = null;
    private intervalMs: number = 10000;

    registerProbe(probe: Probe) {
        this.probes.push(probe);
    }

    start() {
        if (this.interval) clearInterval(this.interval);
        console.log('[Self-Healing] Recovery Manager Started. Monitoring dependencies...');

        // Immediate check
        this.checkAll();

        this.interval = setInterval(() => {
            this.checkAll();
        }, this.intervalMs);
    }

    private async checkAll() {
        for (const probe of this.probes) {
            try {
                const result = await probe.check();
                if (result.status === 'DOWN') {
                    BootstrapState.reportFailure(probe.name as any, result.reason || 'Probe failed');
                } else {
                    BootstrapState.reportRecovery(probe.name as any);
                }
            } catch (e) {
                // If probe throws, consider it DOWN
                BootstrapState.reportFailure(probe.name as any, 'Probe Exception');
            }
        }
    }

    stop() {
        if (this.interval) clearInterval(this.interval);
    }
}

export const recoveryManager = new RecoveryManager();
