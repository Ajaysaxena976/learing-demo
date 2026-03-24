import { v4 as uuidv4 } from 'uuid';

export class UserId {
    constructor(private readonly id: string = uuidv4()) { }

    get value(): string {
        return this.id;
    }

    equals(other: UserId): boolean {
        return this.id === other.id;
    }
}
