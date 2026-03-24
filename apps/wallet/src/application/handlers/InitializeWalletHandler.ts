import { InitializeWallet } from '../commands/InitializeWallet';
import { Wallet } from '../../domain/entities/Wallet';
import { OutboxRepository } from '../../infrastructure/db/outbox/outbox.repository';
import { BaseRepository } from '../../infrastructure/db/repositories/base.repository';

export class InitializeWalletHandler {
    constructor(
        private readonly outboxRepo: OutboxRepository,
        private readonly baseRepo: BaseRepository
    ) { }

    async execute(command: InitializeWallet, isReplay: boolean = false): Promise<void> {
        await this.baseRepo.withTransaction(async (client) => {
            // 1. Create the new wallet
            const wallet = Wallet.create(command.userId);

            // 2. Persist Wallet (Logic would be in WalletRepository)
            console.log(`[DB] initializing wallet for user ${command.userId}`);

            // 3. ONLY Append to outbox if NOT a replay
            if (!isReplay) {
                await this.outboxRepo.appendEvent({
                    id: crypto.randomUUID(),
                    aggregate_type: 'Wallet',
                    aggregate_id: wallet.id,
                    event_type: 'wallet.initialized',
                    payload: { userId: wallet.userId, balance: 0 }
                }, client);
            }
        });
    }
}
