export interface PrivateLedgerWriter {
    recordAuditLog(data: any): Promise<string>; // Returns block hash/tx id
}
