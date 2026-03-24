import { KafkaProducer } from '@platform/kafka';
import { TOPICS } from '@platform/types';
import { Wallet } from '../../../domain/entities/Wallet';

export class WalletProducer {
    constructor(private readonly producer: KafkaProducer) { }

    async publishBalanceUpdated(wallet: Wallet, changeAmount: number, reason: string): Promise<void> {
        await this.producer.send(TOPICS.WALLET_EVENTS, {
            eventId: crypto.randomUUID(),
            eventType: 'WalletBalanceUpdated',
            eventVersion: 1,
            occurredAt: new Date().toISOString(),
            producer: 'wallet-service',
            payload: {
                walletId: wallet.id,
                userId: wallet.userId,
                newBalance: wallet.balance.value,
                changeAmount,
                reason
            }
        });
    }
}
