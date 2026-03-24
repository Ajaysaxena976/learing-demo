# **02 – Request Lifecycle (Beginner Edition)**

 **This document explains WHAT happens when a request enters the Magnum system,**  
 **STEP BY STEP, from the moment a user clicks a button until data safely reaches**  
 **other services via Kafka.**

 **This is written for developers coming from traditional Node.js / Express boilerplate.**

## **1\. Old Boilerplate Request Flow (What You Know)**

 **Frontend → Route → Controller → Service → Model → Database → Response**

 **Problems:**  
 **\- Controller directly calls multiple services**  
 **\- Services directly read/write many tables**  
 **\- Hard coupling between services**  
 **\- No recovery if something breaks**

## **2\. Magnum Request Flow (High Level)**

 **Frontend → API Controller → Application Handler → Domain Logic → DB \+ Outbox**  
 **→ Kafka → Other Services → Projections**

 **Key rule:**  
 **ONE service handles ONE responsibility.**

## **3\. Step-by-Step Lifecycle (Very Important)**

**STEP 1: Frontend sends HTTP request**

 **Example:**  
 **POST /api/accounts/register**

 **This request ONLY reaches:**  
 **\- Gateway**  
 **\- Accounts Service**

**STEP 2: API Layer (Controllers)**

 **Controller responsibility:**  
 **\- Validate request**  
 **\- Convert request → command**  
 **\- DO NOT contain business logic**

 **Example:**  
 **RegisterUserController creates RegisterUserCommand**

**STEP 3: Application Layer (Handlers)**

 **Handler responsibility:**  
 **\- Orchestrate business flow**  
 **\- Call domain rules**  
 **\- Prepare data for persistence**

 **Think of this as:**  
 **"Traffic police", NOT decision maker**

**STEP 4: Domain Layer**

 **Domain responsibility:**  
 **\- Pure business rules**  
 **\- No database**  
 **\- No HTTP**  
 **\- No Kafka**

 **Example:**  
 **UserRules.validateEmail()**  
 **User.canRegister()**

**STEP 5: Database \+ Outbox (Atomic)**

 **VERY IMPORTANT:**

 **In ONE database transaction:**  
 **\- Save user data**  
 **\- Save event into outbox table**

 **If DB succeeds → event exists**  
 **If DB fails → no event**

 **This guarantees consistency.**

**STEP 6: Outbox Worker → Kafka**

 **Background worker:**  
 **\- Reads outbox table**  
 **\- Publishes events to Kafka**  
 **\- Marks outbox row as sent**

 **Kafka is now the SYSTEM OF TRUTH.**

**STEP 7: Other Services React**

 **Wallet Service consumes UserRegistered event**  
 **Notification Service consumes UserRegistered event**  
 **Reports Service consumes UserRegistered event**

 **NO service calls Accounts Service directly.**

**STEP 8: Projections (Read Models)**

 **Services store only what THEY need.**  
 **This creates fast local read models.**

 **Example:**  
 **Wallet stores userId \+ walletId**  
 **Reports store user snapshot**

## **4\. Why This Is Better Than Boilerplate**

 **✔ No service-to-service HTTP dependency**  
 **✔ Services can be restarted independently**  
 **✔ Full system rebuild possible via Kafka**  
 **✔ Easy horizontal scaling**

## **5\. One Sentence Summary**

 **A request changes ONE database,**  
 **then EVENTS update the rest of the system.**

