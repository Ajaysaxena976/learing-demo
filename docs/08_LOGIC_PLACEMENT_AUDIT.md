# 🧠 Logic Placement & Replay Safety Audit

This audit evaluates the architectural integrity of our microservices, focusing on **Domain Purity** and **Replay Safety**.

---

## 🔍 1. Audit Findings: Misplaced Logic

| Service | Misplaced Item | Current Location | Recommended Location | Risk Level |
| :--- | :--- | :--- | :--- | :--- |
| **Engine** | Reward Calculation | `src/rules/` | `src/domain/rules/` | High (Logic dilution) |
| **Engine** | Learning Workflow | `src/workflows/` | `src/application/workflows/` | Medium (Layer bleeding) |
| **Wallet** | Wallet Initialization | `src/projections/` | `src/application/handlers/` | **CRITICAL** (Side-effect risk) |

### 🚨 The "Projection Side-Effect" Trap
In the `wallet` service, we found logic that created a new wallet inside a Projection Handler. 
**Why this is dangerous:**
If we replay 10,000 historical events to rebuild the projection table, the system would erroneously try to create 10,000 wallets and re-emit 10,000 "WalletCreated" events to Kafka. This would cause a "Feedback Loop Storm" and crash the system.

---

## 🛠️ 2. Corrected Pattern (Standardized)

We have moved to a strict **Consumer → Command → Handler** flow.

1.  **Kafka Consumer (Infra)**: Receives `UserRegistered` event.
2.  **Command (App)**: Translates it to an internal `InitializeWallet` command.
3.  **Handler (App)**: Orchestrates the transaction.
4.  **Domain (Core)**: `Wallet.create()` contains the actual creation logic.

---

## 🔁 3. Replay Safety Impact

We have introduced the `isReplay` flag in our Application Handlers.

### **Rebuild Scenario (The Replay Rule)**:
- **Write-Mode (isReplay = false)**: When a real user signs up, the handler saves to DB AND appends to the Outbox.
- **Rebuild-Mode (isReplay = true)**: When we are replaying Kafka history to rebuild a service DB, the handler saves to DB but **SKIPS** the Outbox.

**Result**: We can rebuild the entire system state from zero without sending a single duplicate notification or event to external services.

---
*Verified by the Distributed Systems Audit Team*
