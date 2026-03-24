# 🚀 Creating a New API: Step-by-Step Guide

This guide explains how to add a new API to the Magnum Platform. We will use the **"Register User"** API as an example.

---

## 🛑 Step 0: The Big Picture (Mental Map)
When a user clicks "Submit", their request travels through these layers:
1.  **Gateway**: Receives the call and sends it to the right service.
2.  **Service Routes**: Maps the URL to a "Controller".
3.  **Validation**: Checks if the "order" is correct (Email is valid, Password is long enough).
4.  **Controller**: Extracts data from the request.
5.  **Application Layer (Command/Handler)**: The "Brain" that decides what to do.
6.  **Domain Layer (Entity)**: Pure business rules (no database here).
7.  **Infrastructure Layer (Repository)**: Saves data to Database + Creates an Event.
8.  **Prisma**: The tool that actually talks to the Database.

---

## 🛠 Step 1: Tell the Gateway about your API
The Gateway is the front door. You must tell it which service should handle the request.

**File:** `apps/gateway/src/app.ts`
1.  Find the `ACCOUNTS` section.
2.  Add a line to proxy the request.
3.  If it's private, add `authMiddleware`. If public, leave it out.

```typescript
// Example: Tell gateway to send /accounts/register to the Accounts Service
app.use('/api/v1/accounts/register', createProxyMiddleware(proxyOptions(SERVICE_MAP.ACCOUNTS)));
```

---

## 📋 Step 2: Define the Joi Validation Schema
Before the logic starts, we must validate the input.

**File:** `apps/accounts/src/api/v1/dtos/schemas.ts`
1. Add a Joi schema at the bottom of the file.

```typescript
import Joi from 'joi';

export const RegisterUserSchema = Joi.object({
    email: Joi.string().email().required(),
    name: Joi.string().min(2).max(50).required(),
    password: Joi.string().min(8).required(),
});
```

---

## 🛤 Step 3: Define the Route in the Service
Map the URL to a piece of code and attach the **Validation Middleware**.

**File:** `apps/accounts/src/api/v1/routes.ts`
1.  Import `validateRequest` from `@magnum/observability`.
2.  Import your schema from Step 2.
3.  Add the middleware to the route.

```typescript
import { validateRequest } from '@magnum/observability';
import { RegisterUserSchema } from './dtos/schemas';

// Map POST /register with VALIDATION
router.post('/register', 
    validateRequest(RegisterUserSchema), // Check data first!
    (req, res, next) => registerController.handle(req, res, next)
);
```

---

## 🎮 Step 4: Create the Controller
The controller is like a waiter. It takes the order (request body) and passes it to the kitchen (handler).

**File:** `apps/accounts/src/api/v1/controllers/register.controller.ts`
1.  Write the `@openapi` (Swagger) documentation.
2.  Extract variables from `req.body`.
3.  Create a **Command** and give it to the **Handler**.

```typescript
async handle(req: any, res: any, next: any) {
    const { email, name, password } = req.body; // 1. Get data
    const command = new RegisterUser(email, name, password); // 2. Package it
    await this.handler.execute(command); // 3. Send to brain
    res.status(201).json({ message: 'User registered' }); // 4. Say "Done!"
}
```

---

## 📋 Step 5: Create the Command
The command is just a simple box (class) that holds the data.

**File:** `apps/accounts/src/application/commands/RegisterUser.ts`
```typescript
export class RegisterUser {
    constructor(
        public readonly email: string,
        public readonly name: string,
        public readonly password: string
    ) { }
}
```

---

## 🧠 Step 6: Create the Handler
This is where the magic happens. The handler orchestrates the work.

**File:** `apps/accounts/src/application/handlers/RegisterUserHandler.ts`
1.  Check if the user already exists.
2.  Talk to shared services (like Keycloak for Auth).
3.  Create a **Domain Entity**.
4.  Tell the **Repository** to save it.

```typescript
async execute(command: RegisterUser): Promise<void> {
    const user = User.create(command.email, command.name, 'keycloak-id'); // Create Entity
    await this.userRepository.save(user); // Save to DB
}
```

---

## 🧬 Step 7: Define the Domain Entity
Entities are "Pure". They don't know about databases. They only know business rules.

**File:** `apps/accounts/src/domain/entities/User.ts`
```typescript
static create(email: string, name: string): User {
    if (!email.includes('@')) throw new Error('Bad email!');
    return new User(email, name);
}
```

---

## 📂 Step 8: Update the Database Model (Prisma)
Before saving, the database must know what a "User" looks like.

**File:** `apps/accounts/src/infrastructure/db/prisma/schema.prisma`
1.  Add your fields to the `model`.
2.  **CRITICAL**: Run `npx prisma generate` in that folder after changing this file.

```prisma
model User {
  id    String @id @default(uuid())
  email String @unique
  name  String
}
```

---

## 💾 Step 9: The Repository (Saving Data + Events)
The repository is the only place that touches the database. 

**File:** `apps/accounts/src/infrastructure/db/repositories/UserRepository.ts`
We do two things at once (**Transaction**):
1.  **Save to DB**: Uses Prisma.
2.  **Save to Outbox**: This "Event" will be sent to Kafka automatically later.

```typescript
await this.executeInTransaction(async (tx) => {
    // 1. Save to Postgres
    await tx.user.create({ data: { email: user.email, name: user.name } });

    // 2. Create an Event (Outbox) - CRITICAL for Microservices
    await this.outboxRepository.save({
        aggregateType: 'User',
        eventType: 'UserRegistered',
        payload: { email: user.email }
    }, tx);
});
```

---

## 🐴 Comparison: Magnum vs Boilerplate (For Detaileds)

| Thing | Old Boilerplate (Detailed Mode) | Magnum (Super Horse Level) | Why Magnum is Better? |
| :--- | :--- | :--- | :--- |
| **Flow** | `Route -> Controller -> Service -> DB` | `Route -> Validation -> Controller -> Handler -> Domain -> Repo -> DB + Event` | Boilerplate is "Blind". Magnum has checks and sends events so other services know what happened. |
| **Validation** | Hard to find, depends on middleware placement. | Standard `validateRequest` middleware imported from `@magnum/observability`. | You can't forget it. It's built into every route definition. |
| **Logic** | Everything sits in `service.js`. Very messy. | Logic split into **Handler** (How it works) and **Domain** (Business Rules). | You can test business rules without a database! |
| **Database** | Direct DB calls everywhere. | Only the **Repository** touches the DB. | If you change your DB tomorrow, you only change 1 file. |
| **Events** | Usually missed. One service doesn't talk to another. | **Outbox Pattern** built-in. Every DB save sends a Kafka message. | This is how 20+ microservices stay in sync without crashing! |

---

## 🏁 Summary Check-list
1.  [ ] **Schema**: Add Joi validation in `schemas.ts`.
2.  [ ] **Routes**: Apply `validateRequest` middleware.
3.  [ ] **Prisma**: Update `schema.prisma` & run `npx prisma generate`.
4.  [ ] **Domain**: Create/Update `Entity.ts`.
5.  [ ] **App**: Create `Command.ts` and `Handler.ts`.
6.  [ ] **Infrastructure**: Update `Repository.ts` to save to DB + Outbox.
7.  [ ] **API**: Create `Controller.ts`.
8.  [ ] **Gateway**: Update `app.ts` to expose the URL.

**Congratulations! You just built an entire robust API!** 🐴🎉
