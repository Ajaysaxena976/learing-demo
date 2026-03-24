import { RewardRules } from '../../../domain/rules/reward.rules';
import { RewardProducer } from '../producers/reward-events.producer';

export class LearningEventsConsumer {
    constructor(private readonly rewardProducer: RewardProducer) { }

    async handleCourseCompleted(event: any): Promise<void> {
        const { userId, courseId, difficulty } = event.payload;

        console.log(`[Engine] Processing course ${courseId} completion for user ${userId}`);

        // 1. Calculate Reward
        const rewardAmount = RewardRules.calculateCourseCompletionReward(difficulty || 1);

        // 2. Publish Reward Event (which Wallet Service listens to)
        await this.rewardProducer.publishRewardCalculated(userId, rewardAmount, `Completed course ${courseId}`);
    }
}
