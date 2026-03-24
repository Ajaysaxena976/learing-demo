# **Magnum Platform – Architecture Components**

## **1\. Introduction**

This document explains EVERY component used in the Magnum architecture in very simple language. It is written for developers coming from traditional Node.js boilerplate architectures.

 Goal: After reading this, you should clearly understand:  
 \- What each component is  
 \- Why it exists  
 \- What problem it solves  
 \- What breaks if you misuse it  
 \- How it compares to boilerplate code

## **2\. Nx Monorepo**

Nx is the backbone of the Magnum platform.

 What Nx does:  
 \- Keeps all services in ONE repository  
 \- Enforces architectural rules  
 \- Speeds up builds using caching

 Boilerplate comparison:  
 \- Boilerplate: multiple repos, duplicated config  
 \- Magnum: one repo, shared rules, controlled boundaries

 Why we use Nx:  
 \- Prevents accidental imports between services  
 \- Makes large teams manageable  
 \- Allows safe refactoring

## **3\. Microservices (apps folder)**

Each folder inside apps/ is ONE independent microservice.

 Key rules:  
 \- One service \= one database  
 \- Services NEVER call each other directly  
 \- Services communicate only via Kafka events

 Why this matters:  
 \- If one service crashes, others keep working  
 \- Databases can be rebuilt from Kafka

## **4\. Gateway**

The Gateway is the ONLY public-facing service.

 Responsibilities:  
 \- Authentication (JWT)  
 \- Request validation  
 \- Rate limiting  
 \- Routing requests to correct service

 Why Gateway exists:  
 \- Internal services stay protected  
 \- Security logic is centralized

## **5\. Domain Layer**

This is the HEART of each service.

 Contains:  
 \- Entities (User, Wallet, Course)  
 \- Business rules

 Important rule:  
 \- Domain MUST NOT import DB, Kafka, Express

 Why:  
 \- Domain logic must stay pure and testable

## **6\. Application Layer**

Application layer coordinates business actions.

 Example:  
 \- RegisterUserHandler  
 \- CreditWalletHandler

 What it does:  
 \- Calls domain logic  
 \- Saves data via repositories  
 \- Emits events to outbox

## **7\. Infrastructure Layer**

This layer talks to the outside world.

 Includes:  
 \- Database connection  
 \- Kafka producers/consumers  
 \- External APIs

 Why separated:  
 \- So domain is not polluted

## **8\. Database (PostgreSQL)**

Each service has its own PostgreSQL database.

 Why not shared DB:  
 \- Shared DB causes tight coupling  
  	\- Schema changes break other services

 Magnum rule:  
 \- Service owns its data forever

## **9\. Transactional Outbox**

Outbox ensures NO DATA LOSS.

 Flow:  
 1\. Save business data  
 2\. Save event to outbox table  
 3\. Commit transaction  
 4\. Worker publishes to Kafka

 Why needed:  
 \- Prevents partial failures

## **10\. Kafka**

Kafka is the SYSTEM OF TRUTH.

 What Kafka stores:  
 \- All events that ever happened

 Why Kafka:  
 \- Replay capability  
 \- Loose coupling  
 \- Massive scalability

## **11\. Projections (Read Models)**

Projections are local copies of other services’ data.

 Why projections exist:  
 \- Avoid service-to-service calls  
 \- Enable fast queries

 Example:  
 \- Wallet service keeps UserSnapshot table

## **12\. Disaster Recovery**

If a database is lost:  
 \- Delete DB  
 \- Reset Kafka offset  
 \- Replay events

 Result:  
 \- DB fully rebuilt

## **13\. Kubernetes**

Each service runs as a pod.

 Why Kubernetes:  
 \- Auto-restart  
 \- Scaling  
 \- Rolling deployments

## **14\. Final Mental Model**

Think of Magnum like a bank ledger:  
 \- Kafka \= transaction log  
 \- Databases \= temporary views

 If you understand this, you understand Magnum.

