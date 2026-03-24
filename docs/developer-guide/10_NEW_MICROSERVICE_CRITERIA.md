# **09 – When to Add a New Microservice** 

This document explains WHEN you should create a new microservice and WHEN you should NOT. This is one of the most important decisions in the Magnum architecture.

 Many systems fail because teams create too many services too early. Magnum is designed to PREVENT that mistake.

## **1\. First, Understand the Goal**

The goal of microservices is NOT:  
 \- To split code randomly  
 \- To make things complex  
 \- To look 'enterprise'

 The REAL goals are:  
 \- Failure isolation  
 \- Independent scaling  
 \- Clear data ownership  
 \- Long-term maintainability

## **2\. The Golden Rule**

👉 A new microservice is created ONLY when:

 • It owns its OWN data  
 • It has its OWN business rules  
 • It can FAIL without breaking others  
 • It has a DIFFERENT scaling profile

 If ANY of these are missing → DO NOT create a new service.

## **3\. Simple Decision Checklist**

Ask these questions IN ORDER:

 1️⃣ Does this logic modify existing service data?  
 → YES → keep it in the same service

 2️⃣ Does it need its own database?  
 → NO → keep it in the same service

 3️⃣ Will this logic grow independently in the future?  
 → NO → keep it in the same service

 4️⃣ Can this service be rebuilt from Kafka events?  
 → NO → redesign first

 Only if ALL answers justify separation → create a service.

## **4\. Good Reasons to Create a New Service**

✅ Wallet Service  
 \- Strong consistency  
 \- Sensitive data  
 \- Financial rules

 ✅ Engine Service  
 \- Complex rule processing  
 \- Heavy async workload  
 \- Independent scaling

 ✅ Reports Service  
 \- Read-heavy  
 \- Can lag behind  
 \- Easily rebuilt

## **5\. BAD Reasons (DO NOT DO THIS)**

❌ 'This file is getting big'  
 ❌ 'We want cleaner folders'  
 ❌ 'Someone said microservices are good'  
 ❌ 'Frontend wants a new API'

 These lead to distributed monoliths.

## **6\. Magnum-Specific Rule**

In Magnum:  
 \- If it needs Kafka → it MAY be a service  
 \- If it needs its own DB → it IS a service  
 \- If it just reads data → it is a PROJECTION, not a service

## **7\. Before Creating a Service, Do This**

1\. Try implementing it as:  
    \- A handler  
    \- A workflow  
    \- A projection

 2\. Observe real usage  
 3\. THEN extract if needed

 This avoids premature microservices.

## **8\. Summary (Very Important)**

✔ Start BIG, split LATE  
 ✔ Services exist to protect DATA  
 ✔ Kafka allows safe extraction later  
 ✔ Microservices are a TOOL, not a GOAL

