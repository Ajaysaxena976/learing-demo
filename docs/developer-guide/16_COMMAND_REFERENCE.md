# **16 – Command Reference**

This document acts as a cheat sheet for all the custom generators and standard Nx commands used in the Magnum platform.

---

## **1. Generators (Scaffolding)**

These commands generate code, configuration, and boilerplate for you.

### **Generate a New Microservice**
Creates a new Node.js microservice with the Magnum structure (DDD layers, Dockerfile, env config, etc.).

```bash
nx generate ./tools/generators/service:service --name=<service-name> --api=<true|false>
```
- **--name**: Name of the service (e.g., `payment-processor`).
- **--api**: `true` if it exposes an HTTP API (Gateway will route to it), `false` if it's a background worker.

### **Generate Contract Tests**
Sets up contract testing infrastructure between a Producer and a Consumer.

```bash
nx generate ./tools/generators/contract-test:contract-test --producer=<producer-service> --consumer=<consumer-service>
```
- **--producer**: The service emitting events or exposing the API (e.g., `accounts`).
- **--consumer**: The service consuming those events (e.g., `wallet`).
- **Effect**: Generates spec files in `apps/<consumer>/tests/contract/`.

---

## **2. Development**

Commands for running and debugging locally.

### **Start a Service**
Runs a single service in development mode (with hot-reload).

```bash
nx serve <service-name>
```
Example: `nx serve accounts`

### **Start All Services**
Runs all applications in the monorepo in parallel.

```bash
nx run-many --target=serve --all
```

### **Start in Replay Mode**
To force a service to rebuild its state from Kafka (simulating a fresh disaster recovery).

**PowerShell:**
```powershell
$env:REPLAY_MODE="true"; nx serve <service-name>
```

**Bash:**
```bash
REPLAY_MODE=true nx serve <service-name>
```

---

## **3. Testing & Quality Assurance**

Commands to ensure code quality and stability.

### **Run Unit Tests**
Runs Jest unit tests for a specific project.

```bash
nx test <project-name>
```

### **Run Contract Tests**
Executes schema validation tests to ensure no breaking changes.

```bash
nx run <consumer-service>:contract-test
```
Example: `nx run wallet:contract-test`

### **Run All Affected Tests**
Runs tests only for projects changed in the current PR (Standard Nx feature).

```bash
nx affected --target=test
```

### **Linting**
Checks for code style violations and architecture rule breaks (e.g., strict module boundaries).

```bash
nx lint <project-name>
```

---

## **4. Building & Deployment**

Commands used by CI/CD pipelines.

### **Build a Service**
Compiles the TypeScript code into `dist/`.

```bash
nx build <project-name>
```

### **Build All**
Compiles everything.

```bash
nx run-many --target=build --all
```

---

## **5. Utility / Maintenance**

### **Dependency Graph**
Visualizes the dependencies between apps and libraries.

```bash
nx graph
```

### **Update Snapshots**
If you have intentionally modified an event schema or API response and need to update the contract snapshots.

1. Run the test (it will fail).
2. Manually verify the new output is correct.
3. Update the snapshot file (JSON) in `apps/<service>/tests/contract/`.
4. Commit the change.
