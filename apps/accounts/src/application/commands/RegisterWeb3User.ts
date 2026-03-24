import { UserRole } from '../../domain/constants/roles';

export class RegisterWeb3User {
    constructor(
        public readonly walletAddress: string,
        public readonly role: UserRole,
        public readonly isWeb3: boolean = true
    ) { }
}
