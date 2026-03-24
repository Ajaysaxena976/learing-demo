export class CreditWallet {
    constructor(
        public readonly walletId: string,
        public readonly amount: number,
        public readonly reason: string
    ) { }
}
