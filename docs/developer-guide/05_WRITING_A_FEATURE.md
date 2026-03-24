# **03 – Writing a New Feature**

# **Purpose of this Document**

This document explains, step by step, how to build ONE complete feature in the Magnum architecture. We will follow a real example: User registration in Accounts service, Wallet initialization, Kafka event flow, and Projection updates. This is written for developers who only know traditional Express/Controller/Service/Model patterns.

## **Traditional Boilerplate Way (Old Thinking)**

Normally, when a user registers:  
 \- Controller validates input  
 \- Controller calls AccountService  
 \- AccountService saves user  
 \- AccountService directly calls WalletService via HTTP  
 \- WalletService creates wallet

 Problems:  
 \- Tight coupling  
 \- If Wallet is down, registration fails  
 \- No audit trail  
 \- Impossible to rebuild system state

## **Magnum Way (New Thinking)**

In Magnum:  
 \- Accounts only cares about Accounts  
 \- Wallet listens to events  
 \- Kafka is the source of truth

 Accounts NEVER calls Wallet directly.

## **Step 1: API Layer (Controller)**

Controller responsibility:  
 \- Validate input  
 \- Convert HTTP request into Command  
 \- Call Application Handler

 Controller MUST NOT:  
 \- Talk to DB  
 \- Publish Kafka events  
 \- Contain business logic

## **Step 2: Application Command & Handler**

Command \= plain data object  
 Handler \= orchestrator

 Handler does:  
 \- Create domain entity  
 \- Validate business rules  
 \- Open DB transaction  
 \- Save entity  
 \- Write Outbox event  
 \- Commit transaction

## **Step 3: Domain Layer**

Domain is PURE logic.

 Domain:  
 \- Does not know HTTP  
 \- Does not know DB  
 \- Does not know Kafka

 Example:  
 \- User.canRegister()  
 \- UserRules.validateAge()

## **Step 4: Database \+ Outbox (Atomic Write)**

In one transaction:  
 \- Insert into users table  
 \- Insert into outbox table

 If transaction fails → nothing is saved.

## **Step 5: Kafka Outbox Worker**

Outbox worker:  
 \- Polls outbox table  
 \- Publishes event to Kafka  
 \- Marks outbox row as sent

 If Kafka is down:  
 \- User registration still succeeds  
 \- Event waits in DB

## **Step 6: Wallet Service Reacts**

Wallet service:  
 \- Subscribes to UserRegistered event  
 \- Creates wallet  
 \- Writes its own outbox event

 Accounts does NOT know Wallet exists.

## **Step 7: Projections (Read Models)**

Projection listens to events and builds query-friendly tables.

 Example:  
 \- user\_wallet\_view  
 \- user\_profile\_view

 Frontend reads from projections, not domain tables.

## **Why This Is Powerful**

\- Services are independent  
 \- Failures are isolated  
 - Full replay possible  
 - Easy scaling  
 - Perfect audit trail

## **Step 8: Quality Assurance (Contract Tests)**

Before merging, you MUST ensure your new feature doesn't break other services.

Run the Contract Test Generator:
```bash
nx generate ./tools/generators/contract-test:contract-test --producer=accounts --consumer=wallet
```

This generates:
- **Consumer Tests**: Verifies that `wallet` can safely consume `accounts` events.
- **API Tests**: Validates OpenAPI schemas if your service has an API.
- **Snapshots**: Stores the expected data shape in git.

Run tests:
```bash
nx run wallet:contract-test
```

If you modify an event schema, you must update the snapshot or version the event properly.
