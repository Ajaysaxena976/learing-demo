
export class Pool {
    constructor(
        public readonly id: string, // Usually 'MASTER_POOL'
        public balance: number,
        public updatedAt: Date
    ) { }

    static create(id: string = 'MASTER_POOL'): Pool {
        return new Pool(id, 1000000, new Date()); // Seed with 1M
    }

    debit(amount: number): void {
        // Simple logic for now
        if (this.balance < amount) {
            throw new Error(`Insufficient funds in Admin Pool. Required: ${amount}, Available: ${this.balance}`);
        }
        this.balance -= amount;
        this.updatedAt = new Date();
    }
}
