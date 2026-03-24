export class PolicyRules {
    static isKeyValid(key: string): boolean {
        return /^[A-Z_]+$/.test(key); // e.g., MAX_USERS
    }

    static isValueValid(value: any): boolean {
        return value !== null && value !== undefined;
    }
}
