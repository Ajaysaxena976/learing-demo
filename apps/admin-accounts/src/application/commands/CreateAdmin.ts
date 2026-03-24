export class CreateAdmin {
    constructor(
        public readonly email: string,
        public readonly role: string,
        public readonly password: string
    ) { }
}
