export interface UserSnapshot {
    userId: string;
    email: string;
    name: string;
    status: 'ACTIVE' | 'SUSPENDED';
}
