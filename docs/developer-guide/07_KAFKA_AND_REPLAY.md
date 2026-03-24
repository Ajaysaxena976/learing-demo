# **04 – Kafka, Events & Replay**

 This document explains Kafka in the Magnum architecture in very simple words.  
 Read this slowly. Kafka is the MOST IMPORTANT component in the system.

## **1\. First: Forget What You Think Kafka Is**

 Kafka is NOT:  
 \- Just a message queue  
 \- Just async communication  
 \- Just for performance

 Kafka IS:  
 \- The memory of the system  
 \- The history of everything that ever happened  
 \- The backbone that allows disaster recovery

## **2\. Traditional App vs Magnum (Simple Comparison)**

 Traditional App:  
 \- Data lives ONLY in database  
 \- If DB is lost → system is dead  
 \- Services directly call each other

 Magnum:  
 \- Database is temporary  
 \- Kafka is permanent  
 \- Services NEVER trust other services’ DBs

## **3\. What Actually Gets Stored in Kafka**

 Kafka does NOT store tables.  
 Kafka stores EVENTS.

 Example:  
 UserRegistered  
 WalletInitialized  
 CoursePublished  
 RewardGranted

 An event means:  
 'SOMETHING HAPPENED'

## **4\. Why We Use the Outbox Pattern**

 Problem without Outbox:  
 \- DB write succeeds  
 \- Kafka publish fails  
 \- Data becomes inconsistent

 Solution:  
 \- Write business data AND event in same DB transaction  
 \- Outbox table stores events safely  
 \- Background worker publishes later

## **5\. Kafka Topics Explained Simply**

 Topic \= Category of events

 Examples:  
 \- user-events  
 \- wallet-events  
 \- learning-events

 Services subscribe ONLY to what they need.

## **6\. Replay: The Superpower**

 Replay means:  
 \- Read Kafka from beginning  
 \- Rebuild database from events

 If Wallet DB is deleted:  
 1\. Empty DB  
 2\. Reset Kafka offset  
 3\. Start Wallet service  
 4\. Kafka rebuilds everything

## **7\. Why This Is Safe**

 \- Events are immutable (never changed)  
 \- Services are disposable  
 \- Kafka never forgets

 - Kafka never forgets

 Result:  
 SYSTEM CAN BE REBUILT ANYTIME

## **8. Automated Replay (Self-Healing)**

Magnum services now include a **Self-Healing Bootstrap** system.

If a service detects:
- Corrupted DB state
- Missing schema tables
- Kafka offset mismatch

It will **AUTOMATICALLY**:
1. Switch to `REPLAY_MODE` (Health Check: UP, Readiness: DOWN)
2. Reset Kafka consumer offsets to 0 (Earliest)
3. Re-consume all events from history
4. Rebuild local database tables
5. Mark itself READY only when caught up

Developers can trigger this manually via env:
`REPLAY_MODE=true`


## **8\. What Developers MUST Remember**

 DO:  
 \- Emit events for state change  
 \- Consume events to build projections

 NEVER:  
 \- Call another service DB  
 \- Expect immediate consistency

## **9\. Mental Model**

 Think like this:

 Database \= Cache  
 Kafka \= Hard Disk  
 Service \= Program

