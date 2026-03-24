import { UserRole } from '../../domain/constants/roles';

export class RegisterUser {
    constructor(
        public readonly email: string,
        public readonly name: string,
        public readonly password: string,
        public readonly role: UserRole,
        public readonly instituteName?: string,
        public readonly instituteType?: string,
        public readonly token?: string
    ) { }
}
