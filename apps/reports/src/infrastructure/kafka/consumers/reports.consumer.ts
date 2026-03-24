import { UserProjection } from '../../../projections/user.projection';
import { WalletProjection } from '../../../projections/wallet.projection';
import { LearningProjection } from '../../../projections/learning.projection';

export class ReportsConsumer {
    constructor(
        private readonly userProjection: UserProjection,
        private readonly walletProjection: WalletProjection,
        private readonly learningProjection: LearningProjection
    ) { }

    async handleEvent(topic: string, message: any) {
        switch (message.eventType) {
            case 'UserRegistered':
                await this.userProjection.handleUserRegistered(message.payload);
                break;
            case 'WalletBalanceUpdated':
                await this.walletProjection.handleBalanceUpdated(message);
                break;
            case 'RewardCalculated':
                await this.learningProjection.handleRewardCalculated(message);
                break;
        }
    }
}
