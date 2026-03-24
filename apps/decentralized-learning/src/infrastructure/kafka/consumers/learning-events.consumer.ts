import { LearningRouter } from '../../../router/learning-router';

export class LearningEventsConsumer {
    constructor(private readonly router: LearningRouter) { }

    async handleCoursePublished(event: any): Promise<void> {
        const { courseId, title } = event.payload;
        console.log(`[Decentralized] New course published: ${title}. calculating distribution...`);

        // Determine which node should host/process this course content
        await this.router.findOptimalNode(courseId);

        // In future: Publish 'ContentReplicationRequested' event to Coordinator
    }
}
