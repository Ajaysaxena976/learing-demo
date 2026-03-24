# Magnum Service Operation Guide

## 0. Fresh Project Setup (First Time Only)

If you have just cloned the repository, follow these steps to get everything running.

### Option A: Automated Setup (Recommended)

Run the "One-Click-Fix" script suited for your environment.

**Windows (Local Development):**
Use `fix_env.ps1` to start Docker infrastructure automatically and initialize the environment.

```powershell
.\fix_env.ps1
```

**Linux/Mac (Server Deployment):**
Use `fix_env.sh` to install dependencies and sync the database.
*Note: This script assumes Infrastructure (Postgres, Kafka, NATS) is already running.*

```bash
chmod +x fix_env.sh
./fix_env.sh
```

---

### Option B: Manual Setup

If you prefer to run step-by-step:

1. **Install Dependencies**

    ```bash
    pnpm install
    ```

    *Note: This will also trigger `prisma:generate` for all services.*

2. **Environment Configuration**
    Ensure `.env` files are created from examples.

    ```bash
    cp .env.example .env
    # Repeat for apps/accounts/.env, etc.
    ```

3. **Start Infrastructure (Docker)**

    ```bash
    docker-compose -f infra/docker-compose.yml up -d
    ```

4. **Initialize Database**

    ```bash
    npm run db:init
    ```

---

## 1. Prerequisites (Run Once / On Setup)

Ensure your environment is healthy before starting work on a specific service.

```bash
# Windows
.\fix_env.ps1

# Linux/Mac
{{ ... }}
```

---

## 2. Standard Service Lifecycle

### 🟢 Start a Service (Development)

Use this command to run a service locally with hot-reloading.

```bash
npx nx serve <SERVICE_NAME>
```

**Example:**

```bash
npx nx serve accounts
```

### ⚡ Updates & Fixes (Prisma/DB)

If you modify `schema.prisma` or pull changes that affect the database:

**Step 1: Generate Client** (Required for code changes)

```bash
npx nx run <SERVICE_NAME>:prisma:generate
```

**Step 2: Update Database** (Required for schema changes)

```bash
npx nx run <SERVICE_NAME>:prisma:migrate
```

---

## 3. Advanced commands

### 🏗️ Build for Production

Compiles the service to `dist/apps/<SERVICE_NAME>`.

```bash
npx nx build <SERVICE_NAME>
```

### 🧪 Run Tests

Executes unit tests for the specific service.

```bash
npx nx test <SERVICE_NAME>
```

### 🧹 Linting

Checks code style and errors.

```bash
npx nx lint <SERVICE_NAME>
```

---

## 4. Troubleshooting

If `npx nx serve` fails with "Module not found" or DB errors:

1. Stop the running service (`Ctrl+C`).
2. Run **Generation** explicitly: `npx nx run <SERVICE_NAME>:prisma:generate`
3. Restart the service: `npx nx serve <SERVICE_NAME>`
