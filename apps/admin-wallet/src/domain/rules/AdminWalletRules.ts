export class AdminWalletRules {
    static canDebit(currentBalance: number, amount: number): boolean {
        return currentBalance >= amount;
    }
}
