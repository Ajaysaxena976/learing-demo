import { DebitPool } from '../../../application/commands/DebitPool';
import { DebitPoolHandler } from '../../../application/handlers/DebitPoolHandler';

export class RewardEventsConsumer {
    constructor(private readonly debitHandler: DebitPoolHandler) { }

    async handleRewardCalculated(event: any): Promise<void> {
        const { userId, amount, reason } = event.payload;
        console.log(`[AdminWallet] Reward calculated for User ${userId}. Debiting pool by ${amount}`);

        const command = new DebitPool(amount, `Reward payoff: ${reason}`);
        await this.debitHandler.execute(command);
    }
}
