export class LearningProjection {
    async handleCourseCompleted(event: any): Promise<void> {
        // Maintain state of user progress for complex Gamification rules (e.g. Streaks)
        console.log('[Projection] Updating user learning history...');
    }
}
