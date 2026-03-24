# Production Deployment Guide

We have introduced a **single command** to handle both database migration and application build for production environments.

## The `deploy` Target

The `deploy` command performs two critical steps automatically:

1. **Migration (Push/Deploy):** Runs `prisma migrate deploy` to update your production database schema.
2. **Build (Generate & Compile):** Runs `prisma generate` (via build dependency) and then compiles your application.

### Command for Server

Run this single command for any service:

```bash
npx nx run <service-name>:deploy
```

### Examples

**Accounts Service:**

```bash
npx nx run accounts:deploy
# Output: Migrates DB -> Generates Client -> Builds App
```

**DePIN Backend:**

```bash
npx nx run depin-backend:deploy
```

**Admin Service:**

```bash
npx nx run admin:deploy
```

**Wallet Service:**

```bash
npx nx run wallet:deploy
```

**Engine Service:**

```bash
npx nx run engine:deploy
```

---

## Starting the Server

After the deployment command finishes successfully, start your server:

```bash
node dist/apps/<service-name>/main.js
```
