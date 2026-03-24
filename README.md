# 🏛️ Magnum Platform

> **Advanced Event-Driven Microservices Architecture for Decentralized Learning & DePIN**

![Status](https://img.shields.io/badge/Status-Active_Development-blue)
![Architecture](https://img.shields.io/badge/Architecture-Event--Driven_%7C_DDD_%7C_Hexagonal-orange)
![Tech Stack](https://img.shields.io/badge/Stack-Node.js_%7C_TypeScript_%7C_Kafka_%7C_Nx-green)

---

## 📖 Executive Summary

**Magnum** is an enterprise-grade, distributed platform designed to handle high-throughput decentralized learning and physical infrastructure networks (DePIN). It moves beyond traditional REST-based monoliths to a fully **Event-Driven Architecture (EDA)** where **Kafka** serves as the immutable central nervous system and single source of truth.

The system is engineered for **Zero Data Loss**, **Infinite Replayability**, and **Strict Domain Isolation**, managed within a high-performance **Nx Monorepo**.

---

## 📐 Architecture Overview

The platform follows a strict **Hexagonal Architecture (Ports & Adapters)** where every microservice is a self-contained "factory" that owns its data and communicates purely via async events.

```mermaid
graph TD
    %% Global Graph Styles
    classDef front fill:#e3f2fd,stroke:#1565c0,stroke-width:2px;
    classDef back fill:#fce4ec,stroke:#c2185b,stroke-width:2px;
    classDef infra fill:#e8f5e9,stroke:#2e7d32,stroke-width:2px;
    classDef db fill:#fff3e0,stroke:#ef6c00,stroke-width:2px,stroke-dasharray: 5 5;

    %% -----------------------------
    %% 1. Entry Point
    %% -----------------------------
    Frontend[Frontend Web / Mobile] -- "1. HTTP" --> Gateway[API Gateway]
    
    %% -----------------------------
    %% 2. Front-Facing Services
    %% -----------------------------
    subgraph "Front-Facing Services (Gateway Access Only)"
        direction LR
        Gateway -- "2. HTTP" --> SvcAccounts[Accounts]
        Gateway -- "2. HTTP" --> SvcAdminAuth[Admin Accounts]
        Gateway -- "2. HTTP" --> SvcMaster[Master Learning]
        Gateway -- "2. HTTP" --> SvcAdmin[Admin Policy]
    end

    %% Databases for Front Services
    SvcAccounts --- DBAccounts[(Accounts DB)]:::db
    SvcAdminAuth --- DBAdminAuth[(Admin Acct DB)]:::db
    SvcMaster --- DBMaster[(Master Lrng DB)]:::db
    SvcAdmin --- DBAdmin[(Admin DB)]:::db

    %% -----------------------------
    %% 3. Messaging Backbone
    %% -----------------------------
    subgraph "Messaging Backbone"
        NATS[NATS: Fast Signals]:::infra
        Kafka{Kafka: Durable Events}:::infra
    end

    %% Producers
    SvcAccounts -.->|3. Event| Kafka
    SvcAccounts -.->|4. Signal| NATS
    SvcAdminAuth -.->|Event| Kafka
    SvcMaster -.->|Event| Kafka
    SvcAdmin -.->|Event| Kafka

    %% -----------------------------
    %% 4. Internal Services
    %% -----------------------------
    subgraph "Backend / Internal Services (NO Gateway Access)"
        Engine[Engine Service]:::back
        Notif[Notification]:::back
        AdminWallet[Admin Wallet]:::back
        DePIN[DePIN Service]:::back
        Wallet[Wallet Service]:::back
        Reports[Reports Service]:::back
        Courses[Courses Service]:::back
        
        subgraph "Decentralized"
            PublicDec[Public Chain Writer]:::back
            PrivateDec[Private Ledger]:::back
        end
    end

    %% Consumers
    Kafka ==> Engine & Notif & AdminWallet & DePIN & Wallet & Reports & Courses & PublicDec & PrivateDec
    NATS -.-> Engine & Notif

    %% Databases for Internal Services
    Engine --- DBEngine[(Engine DB)]:::db
    Notif --- DBNotif[(Notif DB)]:::db
    AdminWallet --- DBAdminW[(Admin Wallet DB)]:::db
    DePIN --- DBDePIN[(DePIN DB)]:::db
    Wallet --- DBWallet[(Wallet DB)]:::db
    Reports --- DBReports[(Reports DB)]:::db
    Courses --- DBCourses[(Courses View DB)]:::db
    PublicDec --- DBPublic[(Public Dec DB)]:::db
    PrivateDec --- DBPrivate[(Private Dec DB)]:::db

    %% Styling
    class SvcAccounts,SvcAdminAuth,SvcMaster,SvcAdmin front;
```

### 🔑 Key Architectural Pillars

1. **Event-First Design**: Services typically do not call each other synchronously. Action A produces an Event, to which Service B reacts.
2. **Transactional Outbox Pattern**: "Dual-write" problems are eliminated. Database updates and Event publishing happen in the same atomic transaction.
3. **Disposable Databases**: Any service database can be nuked and fully rebuilt by replaying the Kafka event log from block zero.
4. **CQRS (Command Query Responsibility Segregation)**: Write models (Domain) are optimized for transactional integrity; Read models (Projections) are optimized for sub-millisecond queries.

---

## 📚 Documentation Hub

We maintain strict, living documentation. **Do not modify architecture without consulting these guides.**

### 🟢 Start Here

* [**Manifest & Roadmap**](docs/01_PLATFORM_MANIFEST.md) - The "Map of the World".
* [**System Architecture**](docs/02_SYSTEM_ARCHITECTURE.md) - High-level diagrams and core concepts.
* [**Developer Guide**](docs/03_DEVELOPER_GUIDE.md) - How to setup, run, and commit code.
* [**Detailed Lifecycle**](docs/developer-guide/12_DETAILED_SERVICE_LIFECYCLE.md) - Bootstrap, Health, and Recovery.
* [**Command Reference**](docs/developer-guide/16_COMMAND_REFERENCE.md) - **Full Cheat Sheet for all CLI tools.**
* [**DevOps / Deployment Guide**](docs/devops/DEPLOYMENT_GUIDE.md) - **(New!)** Step-by-step Server Setup (AWS/Ubuntu).

### 🟡 Governance & Standards

* [**Nx Boundary Rules**](docs/04_NX_GOVERNANCE.md) - Limits on imports and dependencies.
* [**API Versioning**](docs/05_API_VERSIONING_STRATEGY.md) - Handling breaking changes.
* [**Kafka Contracts**](docs/07_KAFKA_EVENT_CONTRACTS.md) - Schema registry and event payload rules.

### 🔴 Operations & Security

* [**Security Review**](docs/10_SECURITY_REVIEW.md) - Auth flows and secret management.
* [**DR Runbook**](docs/12_DISASTER_RECOVERY_RUNBOOK.md) - What to do when production burns down.
* [**Rebuild Guarantees**](docs/13_REBUILD_GUARANTEES.md) - Mathematical proof of data recovery.

> *For a step-by-step learning path, check the [**Developer Guide Folder**](docs/developer-guide/15_LEARNING_PATH.md).*

---

## 🛠️ Technology Stack

| Category | Technologies |
| :--- | :--- |
| **Core Runtime** | Node.js v20+, TypeScript v5+ |
| **Monorepo Tooling** | Nx (Neutron), PNPM |
| **Messaging** | Apache Kafka (Redpanda in dev), NATS (Ephemeral) |
| **Database** | PostgreSQL 16 (Per-Service Schema) |
| **API Layer** | Express.js (Service), Fastify (Gateway) |
| **Infrastructure** | Docker, Kubernetes, Terraform |
| **Observability** | Prometheus, Grafana, OpenTelemetry |

---

## 🧩 Service Catalog

| Service | Responsibility | Type |
| :--- | :--- | :--- |
| **`gateway`** | Authentication, Rate Limiting, Request Routing | Edge |
| **`accounts`** | User Identity, Profile Management | Core Domain |
| **`wallet`** | Token Balances, Ledger Management | Core Domain |
| **`master-learning`** | Course Publishing, Curriculum Management | Core Domain |
| **`engine`** | Gamification Rules, XP Calculation | Core Domain |
| **`depin-backend`** | Physical Infrastructure Node Management | DePIN |
| **`dr-projection`** | Global audit log and system state reconstruction | Infra |

---

## 🚀 How to Create an API

The Magnum Platform uses a strict **Hexagonal Architecture** with **Command/Handler** patterns. To ensure consistency and enable the **Outbox Pattern** (Event-Driven sync), all APIs must follow our standardized workflow.

**[👉 Read the Step-by-Step API Creation Guide](docs/developer-guide/17_API_CREATION_STEP_BY_STEP.md)**

### Quick Flow Summary

1. **Route**: Define endpoint in `routes.ts`.
2. **Validation**: Add Joi schema in `schemas.ts` and apply `validateRequest`.
3. **Controller**: Handle HTTP request and dispatch a **Command**.
4. **Handler**: Execute business logic in the `application` layer.
5. **Domain**: Apply core rules in pure `entities`.
6. **Repository**: Save data to Postgres + Outbox (Kafka) in one atomic transaction.

---

## 🚀 Getting Started

### 1. Prerequisites

Ensure your environment meets the following strict requirements:

* **Operating System**: Linux (Ubuntu 22.04+), macOS (Ventura+), or WSL2 on Windows.
* **Node.js**: **v20.x** (LTS). Use `nvm` to switch.
* **Docker Engine**: v24+ with Compose v2.
* **Package Manager**: `pnpm` (v9+).

    ```bash
    npm i -g pnpm
    ```

### 2. Environment Setup

**[👉 Read the Complete Service Operation Guide](docs/SERVICE_OPERATION_GUIDE.md)**

#### Quick Start (Automated)

```bash
# Windows
.\fix_env.ps1

# Linux/Mac
./fix_env.sh
```

#### Manual Setup

```bash
# 1. Clone the repository
git clone <repo-url>
cd master-magnum

# 2. Install dependencies (Strict Lockfile)
# We use PNPM workspaces. Do not use npm or yarn.
pnpm install

# 3. Start Local Environment (Infrastructure)
# Spins up Postgres, Kafka (Redpanda), Zookeeper, and Redis via Docker.
npm run infra:up

# Verify infrastructure is running:
docker ps

# 4. Database Setup
# The 'infra:up' command automatically initializes the database schema for all services.
# If you ever need to re-sync manually, you can run:
npm run db:init
```

### 3. Running Services

You can run services individually for focused development or in parallel.

```bash
# Option A: Run the Gateway (Entry Point)
# This usually listens on port 3000
npx nx serve gateway

# Option B: Run a Core Service
# Example: Accounts Service (Port 3001)
npx nx serve accounts

# Option C: Run Multiple Services (Parallel)
npx nx run-many --target=serve --projects=gateway,admin-accounts --parallel

# Option D: Shortcut for common dev services (Gateway + Admin Accounts)
npm run dev
```

To stop infrastructure:

```bash
npm run infra:down
```

---

## 🧪 Quality & Testing

We enforce strict quality gates. Code cannot be pushed if these checks fail.

```bash
# Linting & Circular Dependency Check
npx nx run-many -t lint

# Run Unit Tests
npx nx run-many -t test

# Run Contract Tests (Schema Validation)
nx run <service>:contract-test

# Visualize Project Graph
npx nx graph
```

### 🧱 Architecture Enforcement (New!)

We use a custom strict Nx Generator to create services. **Do not copy-paste folders.**

```bash
# Generate a standard Microservice (Domain + Infra)
npm run gen:service -- --name=my-worker

# Generate a public-facing Service (includes API layer)
npm run gen:service -- --name=my-service --api

# Generate Contract Tests
nx generate ./tools/generators/contract-test:contract-test --producer=accounts --consumer=wallet
```

This generator automatically Enforces:
* **Module Boundaries**: Domain imports are protected.
* **Outbox Pattern**: Infrastructure includes outbox table & worker.
* **Safe Config**: `process.env` is restricted.

---

## ⚡ Command Reference

**[👉 ALL COMMANDS LIST (The "Detailed Edition" - Every command you need)](docs/developer-guide/ALL_COMMANDS_LIST.md)**

A summary of the most used commands:

### **Development**

| Command | Description |
| :--- | :--- |
| `npm run infra:up` | Starts Dockerized infrastructure (pg, kafka, redis). |
| `npx nx serve <app>` | Starts a single service in dev mode. |
| `pnpm gen:service` | Generates a new microservice. |
| `npm run kill <port>` | Kills the process running on the specified port. |
| `npm run dev` | Shortcut to run Gateway and Admin Accounts in parallel. |

### **Testing & Quality**

| Command | Description |
| :--- | :--- |
| `npx nx run-many -t test` | Runs ALL unit tests. |
| `nx run <app>:contract-test` | Runs schema validation tests. |
| `nx generate ...:contract-test` | Generates contract testing infrastructure. |

### **Build & Graph**

| Command | Description |
| :--- | :--- |
| `npx nx build <app>` | Compiles a service to `dist/apps/<app>`. |
| `npx nx graph` | Visualizes the entire dependency graph. |

---

## 🤝 Contribution Guidelines

1. **Strict Typing**: No `any`. Ever.
2. **Hexagonal Rules**: `Domain` cannot import `Infrastructure`.
3. **One Migration per Commit**: Database changes must include a migration file.
4. **Update Manifest**: If you add a file, update `PLATFORM_MANIFEST.md`.

---

© 2025 Magnum Platform Team. All Rights Reserved.
