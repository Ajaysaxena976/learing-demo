# **11 – Complete Service Lifecycle** 

This document explains, in very simple words, how a Magnum microservice starts, runs, handles traffic, fails, and recovers inside Kubernetes.

 Read this slowly. This will remove 80% of deployment confusion.

## **1\. What Is a Service Lifecycle?**

A service lifecycle is the journey of your service from:

 kubectl apply → Pod creation → App startup → Ready → Serving traffic → Restart

 Nothing magical happens. Everything is deterministic.

## **2\. Step 1: kubectl apply**

When you run kubectl apply:  
 \- Kubernetes reads the YAML  
 \- It decides WHERE to run your service  
 \- It creates a Pod

 At this point, your code is NOT running yet.

## **3\. Step 2: Pod Creation**

A Pod is NOT your app.

 A Pod is:  
 \- A wrapper  
 \- Networking  
 \- Volumes  
 \- One or more containers

 Your Node.js app lives INSIDE a container inside the Pod.

## **4\. Step 3: Container Start**

Kubernetes starts the container:  
 \- Pulls Docker image  
 \- Runs CMD (node main.js)

 This is where your code starts executing.

## **5\. Step 4: main.ts**

main.ts is the first file executed.

 It should do ONLY:  
 \- Setup global error handlers  
 \- Call bootstrap()

 No DB logic here.

6. Step 5: bootstrap.ts (MOST IMPORTANT)

bootstrap.ts uses the shared `BootstrapManager` to wire EVERYTHING:

1. **Load Config**: Reads `env.ts` and feature flags.
2. **Init Observability**: Sets up Logger and Tracing.
3. **Connect DB**: Validates connection and required tables.
4. **Connect Kafka**: Validates topic metadata and offsets.
5. **Integrity Check**:
   - IF DB missing OR Schema invalid:
   - -> SWITCH TO **REPLAY MODE**
   - -> SKIP Projections (Pure State Rebuild)
   - -> Reset Offsets to 0
6. **Start Consumers**: Begin processing events.
7. **Start Outbox**: Enable event publishing (if Normal Mode).
8. **Mark READY**: Signal Kubernetes to send traffic.

If bootstrap fails → Pod crashes → Kubernetes retries.

## **7\. Step 6: Readiness & Liveness**

Kubernetes checks:

 Readiness:  
 \- DB connected?  
 \- Kafka connected?

 Liveness:  
 \- Is process alive?

 If readiness fails → no traffic sent.

## **8\. Step 7: Serving Traffic**

Once READY:  
 \- Gateway can route traffic  
 \- Consumers read Kafka  
 \- Projections update DB

 Service is now ACTIVE.

## **9\. Step 8: Crash & Restart**

If service crashes:  
 \- Pod dies  
 \- Kubernetes restarts it  
 \- Kafka offsets ensure no data loss

 This is NORMAL behavior.

## **10\. Why This Architecture Survives**

Because:  
 \- Kafka is source of truth  
 \- DBs are disposable  
 \- Services are stateless  
 \- Replay is always possible

## **11\. Summary (Remember This)**

✔ Pods are replaceable  
 ✔ bootstrap decides success  
 ✔ Health checks protect users  
 ✔ Crashes are expected  
 ✔ Kafka guarantees recovery

