export class UpdatePolicy {
    constructor(
        public readonly key: string,
        public readonly value: string,
        public readonly adminId: string
    ) { }
}
