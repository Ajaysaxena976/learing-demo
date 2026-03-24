import { v4 as uuidv4 } from 'uuid';
import { Balance } from '../value-objects/Balance';
import { WalletRules } from '../rules/WalletRules';

export class Wallet {
    private constructor(
        public readonly id: string,
        public readonly userId: string,
        public balance: Balance
    ) { }

    static create(userId: string): Wallet {
        return new Wallet(uuidv4(), userId, new Balance(0));
    }

    credit(amount: number): void {
        if (!WalletRules.isTransactionValid(amount)) {
            throw new Error("Invalid transaction amount");
        }
        this.balance = this.balance.add(amount);
    }

    debit(amount: number): void {
        if (!WalletRules.isTransactionValid(amount)) {
            throw new Error("Invalid transaction amount");
        }
        if (!WalletRules.canWithdraw(this.balance.value, amount)) {
            throw new Error("Insufficient funds");
        }
        this.balance = this.balance.subtract(amount);
    }
}
