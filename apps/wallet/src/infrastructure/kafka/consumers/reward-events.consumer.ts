export class RewardEventsConsumer {
    async handle(message: any) {
        if (message.type === 'RewardEarned') {
            console.log(`[Consumer] Processing reward for user ${message.payload.userId}`);
            // Trigger CreditWalletHandler
        }
    }
}
