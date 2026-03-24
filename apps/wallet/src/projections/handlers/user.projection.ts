import { UserSnapshot } from '../models/UserSnapshot';
import { UserRegistered } from '@platform/types';

export class UserProjection {
    async handleUserRegistered(event: { payload: UserRegistered }): Promise<void> {
        const { userId, email, name } = event.payload;
        const snapshot: UserSnapshot = {
            userId,
            email,
            name,
            status: 'ACTIVE'
        };
        console.log(`[Projection] Updating local user read model for ${userId}`);
        // Logic to UPSERT into user_snapshots projection table
    }
}
