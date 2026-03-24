# decentralized-learning Service

**Type:** internal

## Responsibility
[TODO: Describe what this service does]

## Kafka Topics
### Produced
- [TODO]
### Consumed
- [TODO]

## Database
- [TODO]

## Database Access (Prisma)
This service uses Prisma ORM for domain writes and the transactional outbox pattern.
- Schema: `src/infrastructure/db/prisma/schema.prisma`
- Client: `src/infrastructure/db/prisma/client.ts`

**Rules:**
- Use Prisma for Writes and Outbox.
- Use Raw SQL for complex Projections.
- Do not import Prisma in Domain layer directly (use Repositories).
