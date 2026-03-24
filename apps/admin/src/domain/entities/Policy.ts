import { PolicyRules } from '../rules/PolicyRules';

export class Policy {
    constructor(
        public readonly key: string,
        public value: string,
        public updatedAt: Date
    ) { }

    static create(key: string, value: string): Policy {
        if (!PolicyRules.isKeyValid(key)) {
            throw new Error(`Invalid policy key format: ${key}`);
        }
        if (!PolicyRules.isValueValid(value)) {
            throw new Error('Policy value cannot be empty');
        }
        return new Policy(key, value, new Date());
    }

    update(newValue: string): void {
        if (!PolicyRules.isValueValid(newValue)) {
            throw new Error('Policy value cannot be empty');
        }
        this.value = newValue;
        this.updatedAt = new Date();
    }
}
