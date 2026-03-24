import { InitializeWallet } from '../../../application/commands/InitializeWallet';
import { InitializeWalletHandler } from '../../../application/handlers/InitializeWalletHandler';
import { UserRegistered } from '@platform/types';

export class UserEventsConsumer {
    constructor(private readonly handler: InitializeWalletHandler) { }

    async handle(event: { eventType: string, payload: UserRegistered }) {
        if (event.eventType === 'UserRegistered') {
            console.log(`[Consumer] User registered. Dispatching InitializeWallet command.`);

            const command = new InitializeWallet(
                event.payload.userId,
                event.payload.email
            );

            // Consumers translate events to commands
            await this.handler.execute(command);
        }
    }
}
