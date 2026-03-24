# 🔄 Database Rebuild & Replay Guarantees

This document outlines how the Magnum Platform handles disaster recovery and data reconstruction using Kafka.

---

## 🏗️ 1. The Idempotency Principle
Every microservice database is designed to be **disposable**. In the event of a total database failure, the system can be restored to its exact state by replaying Kafka events from offset 0.

### 🛡️ How we achieve this:
1.  **Unique Aggregate IDs:** Every record (e.g., `user_id`, `wallet_id`) is a UUID generated at the source of the event.
2.  **Idempotent Repositories:** All `INSERT` operations in our repositories use `ON CONFLICT (id) DO UPDATE` or `DO NOTHING` to handle duplicate events safely.
3.  **Meta Tracking:** The `consumer_offsets` table tracks exactly how much of the Kafka log has been processed locally.

---

## 🛠️ 2. The Rebuild Process (3 Steps)

### Step 1: Data Clearance
If a service database becomes inconsistent, it can be wiped manually. 
*Note: Only Projection tables and Meta tables should be cleared for a "Read Model Refresh". Domain tables should only be cleared if the intention is a full service reset.*

### Step 2: Offset Reset
To trigger a rebuild, the `offset_val` in the `consumer_offsets` table is reset to `0` for the relevant topics.

### Step 3: Kafka Replay
The service's Kafka Consumer detects the revised offset and begins consuming from the beginning of time.
- **Domain Tables:** Re-populate using the history of Commands/Events.
- **Projection Tables:** Re-calculated from scratch using the full historical stream.

---

## 🔌 3. Transactional Integrity
To prevent "Ghost Events" (events that were sent to Kafka but never saved to the DB), we use the **Transactional Outbox**.

```typescript
// Example from apps/accounts/src/application/handlers/register-user.handler.ts
await this.userRepo.withTransaction(async (client) => {
  // 1. Save to Domain Table
  await this.userRepo.create(user, client);
  
  // 2. Append to Outbox Table (Atomic)
  await this.outboxRepo.appendEvent(userRegisteredEvent, client);
});
```

---

## ✅ 4. Rebuild Compatibility Checklist

- [x] All tables use `IF NOT EXISTS` in migrations.
- [x] All writes in Repositories handle `ON CONFLICT`.
- [x] Every service has a `consumer_offsets` table.
- [x] `dr-projection-service` holds a master audit of all events.

---
*Magnum Platform Engineering*
