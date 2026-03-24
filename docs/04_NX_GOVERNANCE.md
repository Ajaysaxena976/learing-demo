# 🏗️ Nx Monorepo Governance & CI Strategy

This document outlines the strict rules enforced in the Magnum Monorepo to protect architectural boundaries and ensure efficient builds.

---

## 🛡️ 1. Module Boundaries (ESLint)

We use the `@nx/enforce-module-boundaries` rule and `no-restricted-imports` to prevent layer bleeding.

### **🚫 Absolute Prohibitions**
1.  **Direct App-to-App Imports**: Microservices must be autonomous. If you need data from another service, use **Kafka Events** or a **Shared Lib**.
    *   *Violation:* `import { User } from '../../accounts/src/...'`
2.  **Infrastructure into Domain**: The domain layer (core business logic) must remain pure. It cannot depend on the database, API, or messaging layers.
    *   *Violation:* `import { getDb } from '../infrastructure/db/connection'` (inside `domain/`)
3.  **Gateway into Infra Libs**: The Gateway is a lightweight router and should only depend on high-level `shared` contracts.

### **✅ Approved Dependencies**
- **Apps** ➔ `libs/shared` (types, env, auth)
- **Apps** ➔ `libs/infra` (kafka logic, db base)
- **Libraries** ➔ `libs/shared`

---

## ⚡ 2. Build Strategy: "Affected Only"

To save CI costs and time, we never build the whole platform on every PR. We only build what changed.

### **Commands**
- **Lint Changed**: `npx nx affected -t lint`
- **Test Changed**: `npx nx affected -t test`
- **Build Changed**: `npx nx affected -t build`

---

## 🤖 3. Proposed CI Pipeline (GitHub Actions / GitLab CI)

Every Pull Request must pass the following automated gates:

```yaml
jobs:
  validate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm ci
      
      # 1. Enforce Module Boundaries
      - name: Lint (Affected Only)
        run: npx nx affected -t lint --parallel=3
        
      # 2. Verify Logic Stability
      - name: Test (Affected Only)
        run: npx nx affected -t test --parallel=3
        
      # 3. Verify Compilation
      - name: Build (Affected Only)
        run: npx nx affected -t build --parallel=3
```

---

## 🏷️ 4. Tagging System
We use project tags to categorize services for boundary enforcement:
- `type:app`: Main executable.
- `layer:microservice`: Standard internal service.
- `layer:gateway`: Public-facing router.
- `scope:shared`: Platform-wide contracts (The Language).
- `scope:infra`: Shared technical modules (The Plumbing).

---
*Enforced by Magnum Architecture Council*
