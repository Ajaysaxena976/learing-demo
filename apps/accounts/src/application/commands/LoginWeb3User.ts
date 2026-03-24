export class LoginWeb3User {
    constructor(
        public readonly walletAddress: string,
        public readonly isWeb3: boolean = true
    ) { }
}
