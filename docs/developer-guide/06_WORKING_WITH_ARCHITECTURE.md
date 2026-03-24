# **03 – Working with the Magnum Architecture** 

This document explains the Magnum Architecture from ZERO level.

It is written for developers who are used to traditional Node.js boilerplate projects

(routes → controllers → services → models → database).

 

If you feel confused looking at folders like:

domain, application, infrastructure, projections, outbox, kafka

— this document is for you.

 

\------------------------------------------------------------

 

1\. WHAT PROBLEM ARE WE SOLVING?

 

In a normal boilerplate project:

\- One service handles everything

\- One database holds everything

\- Direct function calls and REST calls connect everything

 

This works until:

\- The project becomes large

\- Multiple teams work together

\- Scaling causes data corruption

\- One bug breaks the whole system

 

Magnum architecture solves this by:

\- Splitting responsibilities clearly

\- Making every service independent

\- Making data changes traceable forever

 

\------------------------------------------------------------

 

2\. THINK OF MAGNUM LIKE A FACTORY

 

Old boilerplate:

One big shop where everyone works on the same table.

 

Magnum:

A factory with departments:

\- API desk (talks to users)

\- Brain (decides what to do)

\- Rules book (business logic)

\- Storage room (database)

\- Loudspeaker (Kafka)

 

Each department does ONLY its job.

 

\------------------------------------------------------------

 

3\. HOW A REQUEST REALLY WORKS

 

Example: User Registration

 

Step 1:

User calls API → POST /register

 

Step 2:

API validates input (email, password)

 

Step 3:

Controller creates a COMMAND

RegisterUserCommand

 

Step 4:

Handler executes business logic

\- Check rules

\- Create User entity

 

Step 5:

Database transaction:

\- Save user

\- Save outbox event

 

Step 6:

Kafka publishes event later

 

Step 7:

Other services react (Wallet, Reports)

 

User API response is already done.

No waiting. No coupling.

 

\------------------------------------------------------------

 

4\. WHY THIS IS BETTER THAN BOILERPLATE

 

Boilerplate:

\- Tight coupling

\- Hard to scale

\- Impossible to replay data

 

Magnum:

\- Loose coupling

\- Safe scaling

\- Full disaster recovery

 

\------------------------------------------------------------

 

5\. IMPORTANT RULES YOU MUST REMEMBER

 

1\. Domain NEVER talks to database

2\. Controllers NEVER contain logic

3\. Services NEVER call other services directly

4\. Kafka is the source of truth

5\. Databases can be rebuilt anytime

 

\------------------------------------------------------------

 

6\. WHAT YOU SHOULD DO AS A DEVELOPER

 

When adding a feature:

\- Think in events, not APIs

\- Write logic once, publish event

\- Let others consume it

 

\------------------------------------------------------------

 

If you understand this file, you understand 60% of Magnum.

 

