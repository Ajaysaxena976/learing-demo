
import { ArchitectureLifecycle } from './flow-types';

export const STANDARD_FLOWS: ArchitectureLifecycle[] = [
    {
        id: 'http-request-lifecycle',
        title: 'Standard HTTP Request Flow (CQRS)',
        description: 'How a standard user request is processed in the Magnum architecture.',
        steps: [
            {
                step: 1,
                actor: 'User',
                action: 'Sends HTTP POST/PUT',
                description: 'Client sends a request (e.g. Create Course) to the API Gateway.',
                type: 'SYNC'
            },
            {
                step: 2,
                actor: 'API',
                action: 'Validate & route',
                description: 'Gateway validates the token, rate limits, and routes to the specific Service.',
                type: 'SYNC'
            },
            {
                step: 3,
                actor: 'Application',
                action: 'Create Command',
                description: 'Controller receives DTO, converts it into an internal Command object.',
                type: 'SYNC'
            },
            {
                step: 4,
                actor: 'Domain',
                action: 'Execute Logic',
                description: 'Domain Aggregate handles the command, checks invariants, and produces Events.',
                type: 'SYNC'
            },
            {
                step: 5,
                actor: 'Infrastructure',
                action: 'Persist (Transactional Outbox)',
                description: 'State changes & Events are saved to the Outbox table in the same transaction.',
                type: 'SYNC'
            },
            {
                step: 6,
                actor: 'API',
                action: 'Return 201/200',
                description: 'Response returns immediately to User. background processing continues.',
                type: 'SYNC'
            }
        ]
    },
    {
        id: 'outbox-kafka-flow',
        title: 'Transactional Outbox to Kafka',
        description: 'How events move from the database outbox to the Message Bus.',
        steps: [
            {
                step: 1,
                actor: 'DB',
                action: 'Commit Transaction',
                description: 'Events are committed to the "outbox" table.',
                type: 'ASYNC'
            },
            {
                step: 2,
                actor: 'Worker',
                action: 'Poll / CDC',
                description: 'A background worker (Bootstrap) polls the outbox table for new rows.',
                type: 'ASYNC'
            },
            {
                step: 3,
                actor: 'Infrastructure',
                action: 'Publish to Kafka',
                description: 'The worker takes the event payload and publishes it to the Kafka Topic.',
                type: 'ASYNC'
            },
            {
                step: 4,
                actor: 'DB',
                action: 'Mark Processed',
                description: 'The outbox row is marked as "published" to prevent duplicates.',
                type: 'ASYNC'
            }
        ]
    },
    {
        id: 'kafka-consumption',
        title: 'Kafka Event Consumption',
        description: 'How services react to things happening in other services.',
        steps: [
            {
                step: 1,
                actor: 'Kafka',
                action: 'Push Message',
                description: 'Kafka broker sends the message to a Service Consumer Group.',
                type: 'ASYNC'
            },
            {
                step: 2,
                actor: 'Application',
                action: 'Handler Triggered',
                description: 'The @EventPattern handler in the consuming service wakes up.',
                type: 'ASYNC'
            },
            {
                step: 3,
                actor: 'Domain',
                action: 'Process Policy',
                description: 'Service executes side-effects (emails, updates) based on the event.',
                type: 'ASYNC'
            }
        ]
    },
    {
        id: 'projection-rebuild',
        title: 'Projection Rebuild (Read Model)',
        description: 'How read-optimized views are built from the event stream.',
        steps: [
            {
                step: 1,
                actor: 'User',
                action: 'Trigger Rebuild',
                description: 'Admin triggers a replay for a specific projection.',
                type: 'ASYNC'
            },
            {
                step: 2,
                actor: 'DB',
                action: 'Truncate Table',
                description: 'The existing Read Model table is cleared.',
                type: 'ASYNC'
            },
            {
                step: 3,
                actor: 'Kafka',
                action: 'Replay Events',
                description: 'Consumer rewinds to Offset 0 and re-reads all historical events.',
                type: 'ASYNC'
            },
            {
                step: 4,
                actor: 'Projection',
                action: 'Apply Changes',
                description: 'The projection logic runs for every event, rebuilding the state.',
                type: 'ASYNC'
            }
        ]
    }
];
