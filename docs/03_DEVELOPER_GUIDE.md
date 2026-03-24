# ✨ Magnum Platform Developer Guide

Welcome to the **Magnum Platform**! This guide is your companion for building scalable, event-driven microservices. We focus on **simplicity**, **autonomy**, and **strict boundaries**.

---

## 🚀 Quick Start

Get up and running in seconds.

| Goal | Command | Description |
| :--- | :--- | :--- |
| **Start Service** | `npx nx serve <app>` | Runs a service like `accounts` locally with live reload. |
| **Visual Graph** | `npx nx graph` | Opens an interactive map of all services and libraries. |
| **Check Health** | `npx nx lint <app>` | Runs architecture robots to check for strict boundary violations. |
| **Build All** | `npx nx run-many -t build` | Compiles the entire platform in parallel. |

> **Pro Tip:** Ensure your infrastructure is running first!
> ```bash
> npm run infra:up  # Starts Kafka, Postgres, Zookeeper
> ```

---

## 🏗️ Architecture "The Wall"

To prevent "Spaghetti Code", we enforce a strict **Fortress Architecture**. Every line of code lives in a specific zone, and crossing zones illegally breaks the build.

### The Zones

1.  **🛡️ The Domain (Pure)**
    *   **Where:** `src/domain`
    *   **Rule:** Pure logic only. **NO** database imports, **NO** Kafka imports, **NO** frameworks. This code should be testable without the internet.

2.  **🧠 The Application (Orchestrator)**
    *   **Where:** `src/application`
    *   **Rule:** Connects the outside world to the Domain. Handles "Commands" (e.g., `RegisterUser`).

3.  **🔌 The Infrastructure (Dirty)**
    *   **Where:** `src/infrastructure`
    *   **Rule:** The only place where DBs, APIs, and Queues live.

### 🚦 The Traffic Rules (Enforced by ESLint)

| Service Type | Can Import Other Apps? | Can Import Infra Libs? | Responsibility |
| :--- | :---: | :---: | :--- |
| **Gateway** | ❌ **NO** | ❌ **NO** | Routing & Auth only. No business logic. |
| **Feature App** | ❌ **NO** | ✅ **YES** | Core business capability (e.g., Accounts). |
| **Shared Lib** | ❌ **NO** | ❌ **NO** | Reusable utils only. |

*Communication between apps happens **exclusively** via Kafka Events. No HTTP calls between services!*

---

## 🛠️ How to Build a Feature (5-Step Flow)

Follow this recipe to add a new feature (e.g., "User Registration") without breaking the architecture.

### Step 1: 📝 Define the Contract
Current state is shared via **Contracts** in `libs/types`.
```typescript
// libs/types/src/events/user-registered.event.ts
export interface UserRegisteredEvent {
  userId: string;
  email: string;
  timestamp: Date;
}
```

### Step 2: 💎 Build the Domain
Write the business rule in `apps/accounts/src/domain`.
```typescript
// Nothing from 'infrastructure' allowed here!
export class User {
  create(email: string) {
    if (!email.includes('@')) throw new Error("Invalid Email");
    // ... logic
  }
}
```

### Step 3: 🎮 Handle the Command
Create a handler in `apps/accounts/src/application`.
```typescript
export class RegisterUserHandler {
  async execute(command: RegisterUserCommand) {
    // 1. Call Domain
    const user = User.create(command.email);
    // 2. Call Repo (Interface only!)
    await this.repo.save(user);
    // 3. Emit Event
    await this.producer.emit('UserRegistered', user);
  }
}
```

### Step 4: 🔌 Wire Infrastructure
Implement the real database adapter in `apps/accounts/src/infrastructure`.
```typescript
// Now we can use Postgres!
export class PostgresUserRepository implements UserRepository {
  async save(user: User) { /* SQL INSERT */ }
}
```

### Step 5: 🔎 Verify
Run the architectural linter.
```bash
npx nx lint accounts
```
*If you see "Module boundary violation", you imported Infrastructure into Domain. Fix it!*

---

## 🧩 Project Structure Map

```text
/
├── 📂 apps/                 # 🚀 The Microservices
│   ├── 🌐 gateway           #   - Entry Point (Proxy)
│   ├── 👤 accounts          #   - Identity Service
│   ├── 💰 wallet            #   - Payments Service
│   └── 🏭 engine            #   - Gamification Engine
│
├── 📂 libs/                 # 📦 Shared Code Blocks
│   ├── 📨 kafka             #   - Kafka Producers/Consumers
│   ├── 📜 types             #   - Shared Interfaces (The "Language")
│   └── 🛡️ auth              #   - Security Utilities
│
└── 📂 infra/                # 🏗️ Docker & Deployment Configs
```

---

## ❓ FAQ

**Q: "I need data from the Wallet service in the Accounts service."**
**A:** Do **NOT** make an HTTP call. Instead, consume the `WalletUpdated` event from Kafka and store a local copy (Read Model) in the Accounts DB.

**Q: "Where do I put my API routes?"**
**A:** In `src/api/controllers` within your specific application (e.g., `apps/accounts/src/api`).

**Q: "The build is failing with type errors?"**
**A:** Check `libs/types`. If you changed a shared contract, you might need to rebuild dependent apps.

---
*Magnum Platform Engineering*
