# 📡 Kafka Event Contracts & Governance

This document defines the rules for inter-service communication via Kafka in the Magnum Platform.

---

## 🏗️ 1. The Standard Event Envelope
Every message published to Kafka **MUST** wrap its data in the `MagnumEvent` envelope. This enables platform-wide consistent logging, auditing, and routing.

```typescript
interface MagnumEvent<T> {
    eventId: string;        // UUID - Fixed for the life of the event
    eventType: string;      // Dot-notated (e.g., "accounts.user.registered")
    eventVersion: number;   // Schema version (e.g., 1, 2)
    occurredAt: string;     // ISO-8601
    producer: string;       // Origin service name
    aggregateId: string;    // ID of the main entity (used as Kafka Key)
    payload: T;             // Business data
    metadata?: object;      // Optional: traceId, causalityId, correlationId
}
```

---

## 🗺️ 2. Topic & Ownership Matrix

| Topic Name | Primary Producer | Primary Consumers |
| :--- | :--- | :--- |
| `user-events` | `accounts` | `wallet`, `notification`, `engine`, `dr-projection` |
| `wallet-events` | `wallet` | `engine`, `reports`, `dr-projection` |
| `learning-events` | `master-learning` | `engine`, `reports`, `dr-projection` |
| `engine-events` | `engine` | `notification`, `dr-projection` |
| `system-events` | `monitoring` | `dr-projection`, `admin-dashboard` |

---

## 🔢 3. Versioning Strategy

We follow a **"Locked Envelope, Fluid Payload"** strategy with strict backward compatibility.

### 🟢 3.1 Non-Breaking Changes (v1 -> v1.x)
- Adding new optional fields to the payload.
- Adding mandatory fields with a default value.
- **Action:** Increment `eventVersion` metadata only if consumers need to detect the capability.

### 🔴 3.2 Breaking Changes (v1 -> v2)
- Renaming a field.
- Removing a field.
- Changing field data type (e.g., `string` to `number`).
- **Action:**
  1. Create a new topic ending in `-v2` (if logical structure changes).
  2. **OR** Produce both old and new event versions to the same topic.
  3. Consumers MUST support `v1` and `v2` during the migration window.

---

## 🛡️ 4. Backward Compatibility Rules
1. **Never delete a field**: Use `deprecated` tags if a field is no longer used.
2. **Nullable by default**: Treat all payload fields as potentially optional in your consumer logic to avoid crashes during schema evolution.
3. **The Schema Hook**: Before publishing, the shared `OutboxWorker` ensures the payload is a valid JSON objects.

---

## 🔎 5. Schema Validation Hook
In `libs/kafka`, we provide a validation entry point.

```typescript
// Usage in OutboxWorker
const isValid = KafkaValidator.validate(msg.event_type, msg.payload);
if (!isValid) throw new Error("Contract violation!");
```

---
*Status: Enforced by the Magnum Platform Core Team*
