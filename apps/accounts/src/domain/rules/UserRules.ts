export class UserRules {
    static isEmailValid(email: string): boolean {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    static isPasswordStrong(password: string): boolean {
        return password.length >= 8;
    }
}
