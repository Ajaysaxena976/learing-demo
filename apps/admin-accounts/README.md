# admin-accounts Service

**Type:** front

## Responsibility
Manages admin user accounts, roles, and authentication/authorization logic for the administration panel.

## Kafka Topics
### Produced
- `AdminCreated`
- `AdminUpdated`
### Consumed
- None currently

## Database
- Uses PostgreSQL.
- Mapped via Prisma ORM.

## Database Access (Prisma)
This service uses Prisma ORM for domain writes and the transactional outbox pattern.
- Schema: `src/infrastructure/db/prisma/schema.prisma`
- Client: `src/infrastructure/db/prisma/client.ts`

**Rules:**
- Use Prisma for Writes and Outbox.
- Use Raw SQL for complex Projections.
- Do not import Prisma in Domain layer directly (use Repositories).

## Troubleshooting

### Issue: DATABASE_URL Not Found During Schema Push
**Error:**
```text
Error: Prisma schema validation - (get-config wasm)
Error code: P1012
error: Environment variable not found: DATABASE_URL.
  -->  schema.prisma:4
   | 
4 |   url      = env("DATABASE_URL")
```

**Cause:**
Running `prisma db push` from the root directory often fails to pick up the service-specific `.env` file where `DATABASE_URL` is defined.

**Solution (Command):**
Run the following command in PowerShell to temporarily set the variable and push the schema:

```powershell
$env:DATABASE_URL="postgresql://admin:password@127.0.0.1:5432/magnum?schema=public"; npx prisma db push --schema=apps/admin-accounts/src/infrastructure/db/prisma/schema.prisma
```

Or, if you have `dotenv-cli` installed:
```bash
npx dotenv -e apps/admin-accounts/.env -- npx prisma db push --schema=apps/admin-accounts/src/infrastructure/db/prisma/schema.prisma
```
