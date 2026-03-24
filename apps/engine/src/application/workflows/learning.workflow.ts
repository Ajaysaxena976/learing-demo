import { LearningEventsConsumer } from '../../infrastructure/kafka/consumers/learning-events.consumer';

export class LearningWorkflow {
    constructor(private readonly consumer: LearningEventsConsumer) { }

    // This would typically orchestrate multi-step sagas
    // For now, it delegates single-event reactions to the consumer
}
