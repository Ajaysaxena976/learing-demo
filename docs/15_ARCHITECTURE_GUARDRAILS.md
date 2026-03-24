# 🛡️ ARCHITECTURE_GUARDRAILS

This document outlines the automated enforcement of Magnum's core architectural principles. These rules are non-negotiable and are enforced at build-time.

## 🚀 Non-Negotiable Rules

### 1. Prisma Isolation
- **Allowed Locations**: 
  - `src/infrastructure/db/prisma.ts` (Singleton only)
  - `src/infrastructure/db/repositories/**` (Data Access logic)
- **Forbidden Everywhere Else**:
  - `domain/**`: Domain must be pure and DB-agnostic.
  - `projections/**`: Must use Raw SQL or optimized read models.
  - `api/**`, `controllers/**`, `routes/**`: APIs must interact via Application Handlers.
  - `libs/**`: Shared platform libraries must remain database-agnostic.

### 2. Single Point of Instantiation
- Only `prisma.ts` is allowed to call `new PrismaClient()`.
- Developers must import the singleton `prisma` from the infrastructure layer.
- Duplicate client instantiations will cause connection pool exhaustion and are blocked at lint-time.

### 3. Layer Boundaries
- **Domain → ANY**: Forbidden. Domain is the center and depends on nothing.
- **Application → Infrastructure**: Allowed ONLY for Repositories.
- **Infrastructure → API**: Forbidden.
- **Projections → Prisma**: Forbidden.

---

## 🛠️ Automated Enforcement

### 🏗️ Build-Time (Nx)
Nx Tags and Dependency Constraints are defined in `nx.json` and `.eslintrc.json`. 
Projects are tagged with `layer:*` and `scope:*`. 
Illegal cross-project dependencies will fail the build immediately.

### 🚨 Lint-Time (ESLint)
We use `no-restricted-imports` and `no-restricted-syntax` to block:
- Prisma imports in forbidden folders.
- `new PrismaClient()` statements.
- Direct database access in the API layer.

### 🧪 CI Enforcement
The pipeline runs `npx ts-node tools/scripts/check-architecture.ts` which:
1. Scans the entire codebase for boundary leaks.
2. Generates `architecture-violations.json`.
3. Fails the build if any violations are detected.

---

## 📝 How to fix violations

### "FORBIDDEN_PRISMA_INSTANTIATION"
**Problem**: You tried to create a new Prisma client.
**Fix**: Remove `new PrismaClient()`. Use:
```typescript
import { prisma } from '../infrastructure/db/prisma';
```

### "DOMAIN_LAYER_PRISMA_LEAK"
**Problem**: Domain entity is importing Prisma types or clients.
**Fix**: Create a clean interface in the domain (if needed) and implement the repository in the infrastructure layer.

### "IO_LAYER_DIRECT_PRISMA"
**Problem**: Controller or Projection is touching the database directly.
**Fix**: Use a Repository for writes, or the legacy `pg.Pool` with Raw SQL for read-heavy projections.
