# **10 – Anti-Patterns That Will Break Magnum** 

This document explains common mistakes that seem harmless but will slowly destroy the Magnum architecture if followed.

 Read this carefully. Most distributed systems fail because of these patterns.

## **1\. Service-to-Service HTTP Calls**

❌ WRONG:  
 Accounts → HTTP → Wallet

 Why this is bad:  
 \- Creates tight coupling  
 \- Causes cascading failures  
 \- Breaks independent scaling

 ✅ CORRECT:  
 Accounts → Kafka Event → Wallet  
 Services communicate using events.

## **2\. Shared Databases**

❌ WRONG:  
 Wallet reads Accounts tables

 Why this breaks systems:  
 \- No ownership  
 \- Schema changes cause outages

 ✅ CORRECT:  
 Each service owns its DB  
 Other services build projections.

## **3\. Business Logic in Controllers**

❌ WRONG:  
 Controller does everything

 ✅ CORRECT:  
 Controller → Handler → Domain

## **4\. Kafka as a Queue**

❌ WRONG:  
 Consume and forget

 ✅ CORRECT:  
 Kafka is an immutable log  
 Offsets manage progress

## **5\. Sync Aggregation APIs**

❌ WRONG:  
 Calling multiple services for one API

 ✅ CORRECT:  
 Use read models and projections

## **6\. Secrets in Events**

❌ WRONG:  
 Private keys in Kafka

 ✅ CORRECT:  
 Secrets stay in owning DB only

## **7\. Too Many Services**

❌ WRONG:  
 Splitting early

 ✅ CORRECT:  
 Extract later using Kafka replay

## **8\. Ignoring Replay Mode**

❌ WRONG:  
 Manual DB fixes

 ✅ CORRECT:  
 Replay from Kafka

## **9\. Summary**

✔ Events over APIs  
 ✔ One service \= one DB  
 ✔ Kafka is forever  
 ✔ Projections for reads

