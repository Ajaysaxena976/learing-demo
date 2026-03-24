# Prisma Resilience & Standardization Plan

## 1. Executive Summary

The recent build failures were caused by two primary factors:

1. **Configuration Drift**: The `accounts` service lacked the `prisma:generate` target in its `project.json`, causing it to be skipped during the global generation phase.
2. **Resource Contention on Windows**: Running `prisma:generate` in parallel across 8+ projects caused file locking (`EBUSY`) issues with the Prisma Query Engine binaries in the temporary directory.

This document outlines a "FAANG-grade" solution to permanently resolve these issues, ensure standardization across all microservices, and provide resilient recovery mechanisms.

## 2. Root Cause Analysis

| Issue | Cause | Impact |
| :--- | :--- | :--- |
| **Missing Artifacts** | `apps/accounts/project.json` missing `prisma:generate` target. | `npx nx serve accounts` fails with `MODULE_NOT_FOUND` for the Prisma client. |
| **Build Failure** | `postinstall` script runs `nx run-many ... --all` in parallel. | Windows OS locks shared temporary files causing `EBUSY` errors during simultaneous generation. |
| **DB Init Failure** | `npm run db:init` assumes DB is running on port 5440. | Fails if `infra/docker-compose.yml` is not up. |

## 3. Implementation Plan

### Phase 1: Standardization (Immediate Fix)

We will enforce a strict schema for `project.json` across all services. Every service containing a `schema.prisma` must have explicit `prisma:generate` and `prisma:migrate` targets.

**Action Items:**

- [ ] Patch `apps/accounts/project.json` to include the missing targets.
- [ ] Audit all other apps for similar missing configurations.

### Phase 2: Concurrency Control (Resilience)

To permanently solve the Windows file locking issue without sacrificing reliability, we will enforce **sequential execution** for the `prisma:generate` task. This eliminates the race condition where multiple processes fight for the same temporary binary file.

**Action Items:**

- [x] Modify `package.json` scripts to force sequential execution (`--parallel=1`) for `postinstall` (Benefits both Windows locking and CI memory usage).
- [x] Create cross-platform recovery scripts:
  - `fix_env.ps1` (Windows PowerShell)
  - `fix_env.sh` (Linux/Mac Bash)

### Phase 3: Automation & Verification (Prevention)

We will create a verification script to ensure the environment is healthy before starting development.

**Action Items:**

- [ ] Create `tools/scripts/verify-prisma.js` to check for generated clients and missing targets.
- [ ] create `fix_env.ps1` script in root which will be the single source of truth for environment recovery.

## 4. Recovery & Health Check (The "One Command" Solution)

We will provide a `fix_env.ps1` script that performs the following safe recovery steps:

1. **Environment Check**: Verifies Docker is running.
2. **Infrastructure Up**: Starts `docker-compose` in detached mode (preserving data volumes).
3. **Clean & Install**: Removes `node_modules` *only if necessary*, then runs `pnpm install` with the new sequential `postinstall` script.
4. **Database Init**: Waits for the DB to be ready and runs `npm run db:init` (using `prisma db push` which is safe for existing data).

## 5. Proposed Configuration Changes

### `package.json` (Script Update)

```json
"postinstall": "npx nx run-many --target=prisma:generate --all --parallel=1"
```

*Note: Setting parallel=1 imposes sequential execution, preventing the checking race condition.*

### `apps/accounts/project.json` (New Targets)

```json
"prisma:generate": {
  "executor": "nx:run-commands",
  "options": {
    "command": "pnpm exec prisma generate --schema=apps/accounts/src/infrastructure/db/prisma/schema.prisma"
  },
  "inputs": [
    "{projectRoot}/src/infrastructure/db/prisma/schema.prisma"
  ],
  "cache": true
},
"prisma:migrate": {
  "executor": "nx:run-commands",
  "options": {
    "command": "pnpm exec prisma migrate dev --schema=apps/accounts/src/infrastructure/db/prisma/schema.prisma"
  }
}
```

## 6. Working with Single Services (Targeted Execution)

If you only want to fix or update **one service** (e.g., `accounts`) without running the global script:

### Generate Client Only

```bash
npx nx run accounts:prisma:generate
```

### Update Database Only

```bash
npx nx run accounts:prisma:migrate
```
