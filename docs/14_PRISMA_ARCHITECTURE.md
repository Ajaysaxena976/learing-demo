# 📄 PRISMA_ARCHITECTURE

## 🔍 Architecture Summary
The Magnum platform utilizes Prisma ORM as the primary data access layer for microservices. To maintain the **Kafka-First, Event-Driven Architecture**, strict rules are enforced regarding its usage.

### 🏗️ Design Principles

1.  **Staff-Level Singleton**:
    - Each microservice maintains a single `PrismaClient` instance in `src/infrastructure/db/prisma.ts`.
    - This singleton handles `SIGTERM` / `SIGINT` signals to ensure clean database disconnection, preventing connection leaks in Kubernetes.
    - Logging is managed centrally based on `NODE_ENV`.

2.  **Transactional Outbox Pattern**:
    - Handlers must never publish to Kafka directly.
    - All business writes must be atomic: the Domain State and the Event Outbox Entry must be saved within the same Prisma transaction (`prisma.$transaction`).
    - This guarantees that an event is only published if the database write succeeds.

3.  **Physical Layer Isolation**:
    - Prisma is strictly an **Infrastructure** concern.
    - It must never be imported or used within the `domain/` or `api/` layers.
    - Data access is abstracted through Repositories located in `src/infrastructure/db/repositories/`.

4.  **Projections & Replay Safety**:
    - Read-model projections for Kafka events MUST NOT use Prisma for high-volume writes.
    - They should use the legacy `pg.Pool` with Raw SQL to ensure maximum performance and decoupling from the Write Model schema.
    - Service databases must be fully rebuildable from Kafka at any time.

---

## 📌 Developer Guidelines

### ✅ Where Prisma is ALLOWED
- `src/infrastructure/db/prisma.ts`: The singleton definition.
- `src/infrastructure/db/repositories/*.ts`: Complex query and transaction logic.
- `application/handlers/*.ts`: Mediating business logic (reading via repositories).

### 🚫 Where Prisma is FORBIDDEN
- `domain/**`: Domain logic must remains pure and testable without a database.
- `projections/**`: Direct SQL only.
- `api/**`: Controllers must never touch the database. They should trigger commands.
- `libs/**`: Shared platform libraries must remain database-agnostic.

### 🛠️ Example Safe Transactional Save
```typescript
// Inside UserRepository.ts
async save(user: User): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
        // 1. Save Domain Entity
        await tx.user.upsert({ ... });
        
        // 2. Save Outbox Event
        await tx.outbox.create({ ... });
    });
}
```
