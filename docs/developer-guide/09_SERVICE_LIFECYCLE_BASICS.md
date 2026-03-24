# **08 – Service Lifecycle** 

 This document explains, step by step, what ACTUALLY happens when you deploy a microservice  
 in the Magnum platform using Kubernetes.

 We will follow the journey from:  
 kubectl apply → Pod → Container → bootstrap.ts → Ready state

 This is written for developers who are NEW to Kubernetes.

## **1\. What is a Service Lifecycle?**

 A service lifecycle is the full life of a microservice:  
 \- When it is created  
 \- When it starts  
 \- When it becomes ready  
 \- When it handles traffic  
 \- When it crashes or restarts

## **2\. Step 1: kubectl apply**

 When you run:  
 kubectl apply \-f deployment.yaml

 You are telling Kubernetes:  
 "I want this service to exist in the cluster."

## **3\. Step 2: Pod Creation**

 Kubernetes creates a POD.  
 A pod is NOT your app. It is a box that can run containers.

## **4\. Step 3: Container Starts**

 Inside the pod, Docker starts your container.

 What runs first?  
 👉 node dist/main.js

## **5\. Step 4: main.ts runs**

 main.ts is the ENTRY POINT.  
 It does only ONE job:  
 Call bootstrap.ts

## **6\. Step 5: bootstrap.ts (MOST IMPORTANT)**

 bootstrap.ts wires EVERYTHING together:  
 \- Loads environment variables  
 \- Connects to PostgreSQL  
 \- Connects to Kafka  
 \- Starts Outbox Worker  
 \- Starts API server

## **7\. Step 6: Health Checks**

 Kubernetes checks:  
 \- Is the process alive?  
 \- Is /health returning OK?

 Only then traffic is allowed.

## **8\. Crash & Restart**

 If the service crashes:  
 \- Kubernetes restarts the pod  
 \- bootstrap.ts runs again  
 \- Kafka consumers resume from offsets

## **9\. Why This Design is Safe**

 Because:  
 \- No in-memory state is trusted  
 \- Kafka can replay  
 \- DB can rebuild

## **10\. Golden Rules**

 \- Never put logic in main.ts  
 \- bootstrap.ts must be idempotent  
 \- Services must survive restarts

