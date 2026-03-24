# **12 – Beginner Learning Path & Architecture Map** 

This document tells a NEW developer exactly HOW to learn the Magnum architecture without getting confused.

 Follow this in order. Do NOT jump ahead.

## **1\. Who This Guide Is For**

This guide is for developers who:  
 \- Come from boilerplate MVC (routes → controllers → services → models)  
 \- Are new to event-driven systems  
 \- Feel lost in microservices

 If this is you, this guide is written for you.

## **2\. The Magnum Mental Shift**

Old mindset:  
 Request → Controller → Service → DB → Response

 Magnum mindset:  
 Request → Command → Domain → Event → System reacts

 You stop thinking in APIs.  
 You start thinking in EVENTS.

## **3\. 7-Day Learning Plan**

Day 1:  
 \- Read: 00 Working with Magnum  
 \- Read: 01 Mental Model  
 \- Do NOT write code

 Day 2:  
 \- Read: 02 Request Lifecycle  
 \- Trace a single request in code

 Day 3:  
 \- Read: 03 Writing a New Feature  
 \- Follow Accounts → Wallet example

 Day 4:  
 \- Read: 04 Kafka & Replay  
 \- Learn why DBs are disposable

 Day 5:  
 \- Read: 05 Common Mistakes  
 \- Read: 10 Anti-Patterns

 Day 6:  
 \- Read: 11 Service Lifecycle  
 \- Understand Kubernetes behavior

 Day 7:  
 \- Read this document again  
 \- Ask architectural questions

## **4\. What NOT to Worry About Initially**

You do NOT need to master:  
 \- Kafka internals  
 \- Kubernetes YAML  
 \- Distributed tracing

 Focus on:  
 \- Domain logic  
 \- Commands & handlers  
 \- Events

## **5\. How to Navigate the Codebase**

When you open a service:  
 1\. Read README.md  
 2\. Open main.ts  
 3\. Open bootstrap.ts  
 4\. Ignore infrastructure first  
 5\. Start in domain/

 Never start from controllers.

## **6\. Architecture Map (Simple)**

Frontend → Gateway → Commands  
 Commands → Domain → DB  
 Domain → Events → Kafka  
 Kafka → Other Services  
 Kafka → Projections

 Everything flows THROUGH Kafka.

## **7\. Graduation Checklist**

You are Magnum-ready when you:  
 \- Never call another service directly  
 \- Never share databases  
 \- Think in events  
 \- Trust Kafka replay  
 \- Are comfortable with crashes

## **8\. Final Advice**

Magnum is designed for:  
 \- Scale  
 \- Safety  
 \- Longevity

 It may feel slower at first.  
 It will save you YEARS later.

