export class RewardRules {
    static calculateCourseCompletionReward(courseDifficulty: number): number {
        return courseDifficulty * 10;
    }

    static calculateStreakBonus(streakDays: number): number {
        return Math.floor(streakDays / 7) * 5;
    }
}
