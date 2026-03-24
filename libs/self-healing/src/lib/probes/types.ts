
export interface ProbeResult {
    status: 'UP' | 'DOWN';
    latencyMs?: number;
    reason?: string;
}

export interface Probe {
    name: string;
    check(): Promise<ProbeResult>;
}
