# **06 – Deployment & Kubernetes** 

 This document explains how Magnum services run on servers using Kubernetes.  
 It assumes ZERO prior Kubernetes knowledge.  
 We explain everything slowly and clearly.

## **1\. What happens after code is written**

You write code → push to git → CI builds Docker image → Kubernetes runs it.

## **2\. What is Kubernetes (very simple)**

Kubernetes is a manager that keeps your services alive, running, and scalable.

## **3\. What is a Pod**

A Pod is a box that runs your Node.js service. One pod \= one running service instance.

## **4\. What is a Container**

A container is your app packaged with Node.js and dependencies.

## **5\. What happens when kubectl apply runs**

Kubernetes creates pods, pulls images, starts containers.

## **6\. What main.ts does**

main.ts is the first file executed when the container starts.

## **7\. What bootstrap.ts does**

bootstrap.ts connects DB, Kafka, NATS, starts workers.

## **8\. Health checks**

/health tells Kubernetes whether the service is ready.

## **9\. Scaling**

More traffic → more pods → Kafka ensures safety.

## **10\. Failure scenarios**

If pod crashes → Kubernetes restarts it automatically.

