import { PrivateLedgerWriter } from '../../../blockchain/adapters/ledger.interface';

export class AuditParamsConsumer {
    constructor(private readonly ledger: PrivateLedgerWriter) { }

    async handleSensitiveEvent(event: any): Promise<void> {
        const { eventId, eventType, occurredAt, payload } = event;

        // We only record metadata for audit, not full PII if possible, or encrypted PII
        const auditEntry = {
            eventId,
            eventType,
            timestamp: occurredAt,
            resourceId: payload.userId || payload.courseId || 'unknown'
        };

        const txId = await this.ledger.recordAuditLog(auditEntry);
        console.log(`[PrivateDec] Audit entry secured. Ledger TX: ${txId}`);
    }
}
