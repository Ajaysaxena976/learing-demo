import { UserRegistered } from '@platform/types';

export class UserProjection {
    async handleUserRegistered(event: UserRegistered): Promise<void> {
        console.log(`[Reports] Creating overview for user ${event.userId}`);
        // INSERT INTO user_overviews (user_id, email, name) VALUES (...)
    }
}
