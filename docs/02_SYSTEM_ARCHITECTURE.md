# 🏗️ Magnum System Architecture & Technical Blueprint

This document explains the high-level design, folder structure, and interaction patterns of the **Magnum Platform**.

---

## 🛰️ 1. Core Technology Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Monorepo** | [Nx](https://nx.dev) | Manages builds, testing, and boundaries between 20+ projects. |
| **Language** | [TypeScript](https://www.typescript.org/) | Type safety across microservices and shared libraries. |
| **Database** | [PostgreSQL](https://www.postgresql.org/) | Persistence. One database per service to ensure total isolation. |
| **Messaging** | [Kafka](https://kafka.apache.org/) | The "System of Truth". All state changes are broadcast as events. |
| **Runtime** | [Node.js](https://nodejs.org/) | High-performance asynchronous execution for microservices. |

---

## 📂 2. Directory Structure

The platform uses a strict separation between **Front-Facing API Services** and **Internal Backend Services**.

### 🏠 2.1 Service Classification

**🌐 Front-Facing Services (Public API Layer)**
* Exposed via **Gateway**.
* Contain `src/api` (Controllers, Routes, Swagger).
* **Allowed:** `accounts`, `admin`, `admin-accounts`, `master-learning`, `courses`.

**⚙️ Internal Backend Services (Event-Driven Layer)**
* **NO** REST API. **NO** `src/api` folder.
* **NO** inbound HTTP traffic (except `/health`).
* Purely Kafka Consumers & Producers.
* **Examples:** `wallet`, `engine`, `reports`, `notification`, `decentralized-learning`, `depin-backend`, `dr-projection-service`, etc.

### 🏠 2.2 Project-Wide Structure
```text
/
├── .nx/                     # Nx cache, task history, and metadata
├── apps/                    # 🚀 The Microservices (Applications)
│   ├── gateway/            # 🛡️ THE ONLY INGRESS POINT (Redirects to Front-Facing Services)
│   ├── accounts/           # (Front-Facing) User Identity & Profiles
│   ├── wallet/             # (Internal) Payments, Ledger & MGM Tokens
│   ├── engine/             # (Internal) Gamification & XP Logic
│   └── ... (21 total)
│
├── libs/                    # 📦 Shared Libraries (Shared Logic)
│   ├── kafka/              # KafkaManager, OutboxWorker, Event Envelopes
│   ├── types/              # Cross-service Interface & Topic definitions
│   ├── auth/               # JWT validation & Identity tools
│   ├── config/             # Standardized Environment loading
│   └── observability/      # Logging, Tracing, and Metrics wrappers
│
├── infra/                   # 🏗️ Local Infrastructure (Docker, K8s manifests)
├── docs/                    # 📖 Architecture, Onboarding, and DR docs
```

### 🛰️ 2.3 Service Internal Structure (Hexagonal/DDD)

Every service follows this structure, but **Internal Services** strictly OMIT the `api` adapter.

```text
apps/<service>/src/
├── domain/                  # 🛡️ THE HEART: Pure logic. 
│                            #   (Entities, Workflows). 0 Dependencies.
│
├── application/             # 🧠 THE BRAIN: Use Case Orchestrators.
│                            #   (RegisterUserHandler, CreateTicket).
│
├── infrastructure/          # 🔌 THE PLUMBING: External connections.
│   ├── db/                  #   - Repositories, Pool, Migrations (.sql)
│   ├── kafka/               #   - Event Producers & Consumers
│   └── api/                 #   - [FRONT-FACING ONLY] Routes, Controllers, DTOs
│
├── config/                  # ⚙️ env.ts (Typed configuration)
├── bootstrap.ts             # 🛠️ Wiring: Inits DB, Kafka, Workers (No Express App for Internal)
└── main.ts                  # ⚡ Entry Point: Calls bootstrap()
```

---

## 🔄 3. Communication Patterns

### ❌ Strict Prohibitions
- **Internal Services exposing HTTP:** Internal services MUST NOT have business REST endpoints.
- **Gateway bypassing Front Layer:** Gateway MUST NOT route traffic to Internal Backend services.
- **Direct Service-to-Service HTTP:** Service A never talks to Service B via REST.
- **Shared Databases:** Service A cannot query Service B's tables.

### ✅ What we DO: Event-Driven Architecture
We use the **Transactional Outbox Pattern** to ensure data consistency between the Database and Kafka.

1.  **Atomic Write:** In a single DB transaction, the service saves data to its `domain_table` AND an `outbox` table.
2.  **Background Processing:** The `OutboxWorker` (running in every service) polls the `outbox` table.
3.  **Publish:** It converts the row into a **Magnum Event** and pushes it to Kafka.
4.  **Subscribe:** Other services (like `notification` or `reports`) listen to these topics and update their own local tables (**Projections**).

---

## 🛡️ 4. Disaster Recovery (DR) Strategy

Our DR is built on **Kafka Replayability**.

- **System of Truth:** Kafka holds the history of everything that happened.
- **The DR Service:** The `dr-projection-service` acts as a "Black Box". It consumes *every* topic and stores a linear audit log in a massive PostgreSQL database.
- **Service Recovery:** If the `wallet` database is corrupted/deleted, we can wipe it, set the Kafka offset back to 0, and replay all events to rebuild the `wallets` table from scratch.

---

## 🛠️ 5. Key Infrastructure Files

### `src/infrastructure/db/connection.ts`
Manages the `pg.Pool`. It is a singleton. Every service has its own copy to ensure isolation, but they all use the same battle-tested connection logic.

### `src/infrastructure/db/outbox/outbox.repository.ts`
The specific code used to push events into the local DB. It is designed to be used inside a transaction with your business logic.

### `libs/kafka/src/lib/outbox-worker.ts`
The background loop. It ensures that even if Kafka is temporarily down, your business logic keeps working (it just waits in the `outbox` table to be sent later).

---

## 🚦 6. Operational Commands

- **Start Local Infra:** `npm run infra:up` (Starts Kafka, Postgres, Zookeeper).
- **Run a service:** `npx nx serve <service-name>`.
- **View System Graph:** `npx nx graph` (Visualizes how services depend on each other).
- **Verify Architecture:** `npx nx run-many -t build --projects=apps/*` (Ensures strict boundaries).

---
*This architecture is designed for "Infinite Scale". As long as Kafka is running, the platform can be rebuilt, scaled, and repaired without data loss.*
