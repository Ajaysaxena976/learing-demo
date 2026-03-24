import { LearningProjection } from '../../../projections/learning.projection';

export class LearningEventsConsumer {
    constructor(private readonly projection: LearningProjection) { }

    async handleEvent(message: any) {
        if (message.eventType === 'CoursePublished') {
            await this.projection.handleCoursePublished(message);
        }
    }
}
