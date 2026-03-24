# 📊 Read Model Inventory & Projection Strategy

This document defines how the Magnum Platform handles high-performance data reading without using cross-service joins or runtime aggregations.

---

## 📂 1. Current Read Model Inventory

| Service | Read Model (Table) | Sources (Topics) | Purpose |
| :--- | :--- | :--- | :--- |
| **Reports** | `report_users` | `user-events`, `wallet-events`, `engine-events` | Unified view of user activity for the admin dashboard. |
| **Accounts** | `view_wallet_balances` | `wallet-events` | Needed to show balance in profile without calling `wallet-service`. |
| **Wallet** | `view_user_status` | `user-events` | Needed to check if a user is `ACTIVE` before allowing a transaction. |
| **Courses** | `view_user_progress` | `engine-events` | Shows progress bars on course cards. |

---

## 🚫 2. The "No Join" Rule (Aggregation Guidelines)

To maintain infinite scalability, we follow strict rules for data aggregation:

### ❌ Prohibited: Runtime Aggregation
- **No Gateway Joins**: The API Gateway must never fetch data from 3 services and combine them in memory.
- **No Cross-Service HTTP**: Service A must never call Service B during a `GET` request to fill in missing fields.

### ✅ Mandatory: Write-Side Aggregation (Projections)
- If Service A needs data from Service B, it must **subscribe** to Service B's events.
- It stores a **denormalized copy** of that data in its own database (a Projection).
- `GET` requests should be "Single Table Selects" whenever possible.

---

## 🛡️ 3. Idempotency & Rebuild Guaranteed

All projections must be **disposable**. You should be able to `TRUNCATE` a projection table and rebuild it from Kafka.

### **The "Safe Projection" Pattern**
```sql
-- Always use UPSERT
INSERT INTO view_wallet_balances (user_id, balance, updated_at)
VALUES ($1, $2, $3)
ON CONFLICT (user_id) DO UPDATE 
SET balance = EXCLUDED.balance, 
    updated_at = EXCLUDED.updated_at
WHERE EXCLUDED.updated_at > view_wallet_balances.updated_at; -- Prevents out-of-order updates
```

---

## ⚡ 4. Performance Optimizations

1.  **JSONB for Flexibility**: For complex secondary data, use `JSONB` columns in projections to avoid migrating schemas every time a minor detail changes.
2.  **Covering Indexes**: Ensure projection tables have indexes that "cover" the common filters (e.g., `user_id`, `status`).
3.  **Audit Match**: The `recorded_at` timestamp in the `dr-projection-service` must match the `occurred_at` in the event to ensure temporal consistency.

---
*Status: Architecture Standard*
