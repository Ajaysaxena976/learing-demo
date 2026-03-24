export interface BlockchainWriter {
    writeHash(hash: string): Promise<string>; // Returns transaction hash
    verifyHash(hash: string): Promise<boolean>;
}
