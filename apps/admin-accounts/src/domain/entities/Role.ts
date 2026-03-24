export class Role {
    constructor(
        public readonly id: string, // UUID
        public readonly name: string,
        public readonly permissions: string[] // Permission slugs
    ) { }

    static create(name: string, permissions: string[] = []): Role {
        // Validation could go here
        return new Role(crypto.randomUUID(), name, permissions);
    }
}
