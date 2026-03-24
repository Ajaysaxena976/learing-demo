export class WalletRules {
    static canWithdraw(currentBalance: number, amount: number): boolean {
        return currentBalance >= amount;
    }

    static isTransactionValid(amount: number): boolean {
        return amount > 0;
    }
}
