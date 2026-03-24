# **05 – Common Mistakes & Anti-Patterns** 

This document explains, in very simple language, the most common mistakes developers make when moving from a traditional Node.js / Express boilerplate architecture to the Magnum event-driven architecture.

## **1\. Why This Document Exists**

If you come from a typical Express or MVC background, your brain is trained to:  
 \- Call other services directly  
 \- Fetch data synchronously  
 \- Aggregate data in controllers

 Magnum works very differently. These habits WILL break the system.

## **2\. Anti-Pattern: Service-to-Service HTTP Calls**

❌ WRONG:  
 Accounts → HTTP → Wallet

 Why it's bad:  
 \- Creates tight coupling  
 \- Causes cascading failures  
 \- Breaks scalability

 ✅ CORRECT:  
 Accounts emits event → Kafka → Wallet reacts asynchronously

## **3\. Anti-Pattern: Shared Databases**

❌ WRONG:  
 One DB used by multiple services

 Why it's bad:  
 \- No isolation  
 \- Impossible recovery  
 \- Schema changes break everything

 ✅ CORRECT:  
 Each service owns its DB. Other services listen to events.

## **4\. Anti-Pattern: Business Logic in Controllers**

❌ WRONG:  
 Controllers validating rules and calculating logic

 ✅ CORRECT:  
 Controllers only translate HTTP → Command  
 Business logic lives in Application \+ Domain

## **5\. Anti-Pattern: Treating Kafka Like a Queue**

❌ WRONG:  
 Kafka used only to send messages and forget

 ✅ CORRECT:  
 Kafka is an immutable history of everything that happened.  
 It allows replay, rebuild, audit, and recovery.

## **6\. Anti-Pattern: Aggregating Data Synchronously**

❌ WRONG:  
 Account API calling Wallet, Courses, Reports live

 ✅ CORRECT:  
 Pre-built projections updated via Kafka  
 Read is fast. Write is async.

## **7\. Golden Rules to Remember**

\- Kafka is the source of truth  
 \- Databases are disposable  
 \- Services do not ask questions  
 \- Services react to facts (events)  
 \- If it feels slow, you designed it wrong

