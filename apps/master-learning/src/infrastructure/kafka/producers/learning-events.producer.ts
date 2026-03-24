import { KafkaProducer } from '@platform/kafka';
import { TOPICS } from '@platform/types';
import { Course } from '../../../domain/entities/Course';

export class LearningProducer {
    constructor(private readonly producer: KafkaProducer) { }

    async publishCoursePublished(course: Course): Promise<void> {
        await this.producer.send(TOPICS.LEARNING_EVENTS, {
            eventId: crypto.randomUUID(),
            eventType: 'CoursePublished',
            eventVersion: 1,
            occurredAt: new Date().toISOString(),
            producer: 'master-learning',
            payload: {
                courseId: course.id.value,
                title: course.title,
                publishedAt: new Date().toISOString()
            }
        });
    }
}
