# **01 – Mental Model: How to Think in Magnum Architecture**

 This document builds the correct MENTAL MODEL for working in Magnum.  
 If you understand this file properly, everything else will feel logical instead of confusing.

 This is written for developers coming from traditional Node.js boilerplate architecture.

## **1\. Why Mental Model Matters**

 Most developers fail with microservices not because of code, but because they think incorrectly.

 If you think:  
 \- "I need data, I will call another service"  
 \- "I need user info, I will query user DB"  
 \- "I will just add one more API"

 Then Magnum will BREAK.

 Magnum works only if you think in EVENTS, OWNERSHIP, and FLOWS.

## **2\. Old Boilerplate Mental Model**

 In classic Node.js boilerplate:

 Request → Route → Controller → Service → Model → DB → Response

 Key characteristics:  
 \- Everything is synchronous  
 \- One database often stores everything  
 \- Services directly call each other  
 \- Data is fetched live from other tables

 This model works for small apps.  
 It FAILS at scale.

## **3\. Magnum Mental Model (Factory Model)**

 Think of Magnum as a FACTORY, not a REST app.

 • Each microservice is a MACHINE  
 • Each machine owns ONE responsibility  
 • Machines DO NOT talk directly  
 • Machines communicate by sending RECEIPTS (events)

 Once a receipt is printed, it cannot be changed.

## **4\. Ownership Rule (Most Important Rule)**

 Each piece of data has EXACTLY ONE OWNER.

 Examples:  
 \- User email → Accounts Service  
 \- Wallet balance → Wallet Service  
 \- Course definition → Master Learning  
 \- XP / rewards → Engine

 If you break ownership:  
 • Data inconsistency happens  
 • Kafka replay fails  
 • Disaster recovery becomes impossible

## **5\. Events Replace Service Calls**

 In Magnum:

 ❌ DO NOT:  
 accounts → call wallet API

 ✅ DO:  
 accounts → emit UserRegistered event  
 wallet → listens → creates wallet

 This gives:  
 \- Zero coupling  
 \- Automatic retries  
 \- Replay capability  
 \- System rebuild from Kafka

## **6\. Local DB Is NOT the Truth**

 This is hard to accept for boilerplate developers:

 Your service database is DISPOSABLE.

 Kafka is the SYSTEM OF TRUTH.

 If DB is deleted:  
 \- You replay Kafka  
 \- DB is rebuilt  
 \- System continues

 If Kafka is lost:  
 \- System is dead

 That is why Kafka is treated like GOLD.

## **7\. How to Think While Coding**

 Before writing code, ask:

 1\. Who owns this data?  
 2\. Is this a command or a reaction?  
 3\. Should this be synchronous or event-based?  
 4\. Can this be replayed safely?  
 5\. Does this break ownership?

 If answers are unclear → STOP.

## **8\. Summary**

 • Magnum is EVENT-FIRST  
 • Services are ISOLATED  
 • Databases are LOCAL CACHES  
 • Kafka is the HISTORY BOOK  
 • Replay is a FEATURE, not a backup

 Once this mental model is clear,  
 everything else becomes easy.

