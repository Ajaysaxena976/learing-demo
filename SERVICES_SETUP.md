# Services Setup & Deployment

We have configured the project so that building a service automatically generates the necessary Prisma client.

## Standard Workflow

For any particular service (e.g., `accounts`, `depin-backend`, `admin`, `wallet`, `engine`, `admin-accounts`):

### 1. Run Database Migrations (Production)

Run this command to apply pending migrations to the database.

```bash
npx nx run <service-name>:prisma:deploy
# Example:
npx nx run accounts:prisma:deploy
```

*(This executes `prisma migrate deploy` for the specific service)*

### 2. Build the Service

Run the build command. This will **automatically** run `prisma generate` to ensure type definitions are up-to-date before compiling.

```bash
npx nx run <service-name>:build
# Example:
npx nx run accounts:build
```

### 3. Run the Server

Start the application using the built artifact.

```bash
node dist/apps/<service-name>/main.js
# Example:
node dist/apps/accounts/main.js
```

---

## Development

For local development, use the serve command. This handles `prisma generate` and `prisma migrate dev` automatically.

```bash
npx nx serve <service-name>
# Example:
npx nx serve accounts
```
