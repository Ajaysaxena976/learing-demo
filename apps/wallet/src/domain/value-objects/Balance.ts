export class Balance {
    constructor(private readonly amount: number) {
        if (amount < 0) {
            throw new Error("Balance cannot be negative");
        }
    }

    get value(): number {
        return this.amount;
    }

    add(amount: number): Balance {
        return new Balance(this.amount + amount);
    }

    subtract(amount: number): Balance {
        return new Balance(this.amount - amount);
    }

    equals(other: Balance): boolean {
        return this.amount === other.amount;
    }
}
