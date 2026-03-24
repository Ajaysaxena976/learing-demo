
# 🏛️ Architecture Introspection

This document details the **Architecture Intelligence** system (`/__arch/*`), which provides real-time, in-browser insight into the architecture of every microservice in the Magnum monorepo.

## 🎯 Purpose
Traditional architecture diagrams rot. They are static, manual, and often wrong.
Magnum uses **Living Documentation**. Every running service can tell you:
1.  **What it is** (Role, Purpose)
2.  **Who it talks to** (Dependencies)
3.  **How healthy it is** (Deep runtime checks + Architectural purity)
4.  **How flow works** (Event Lifecycles)

## 🔒 Security & Safety
**CRITICAL:** These routes are **DEVELOPMENT ONLY**.
*   **Production**: 404 Not Found (Disabled by Environment Lock)
*   **Staging**: 404 Not Found
*   **Dev / Test**: Enabled

Logic:
```typescript
if (process.env.NODE_ENV === 'production') return; // Absolute Kill Switch
```

## 🛠️ API Reference

### 1. Beginner Explanation
**GET** `/__arch/explain`
*   **Target Audience**: New hires, Junior devs.
*   **Returns**: Plain English explanation (No jargon).
*   **Example**:
    ```json
    {
      "role": "Receptionist",
      "analogy": "Front Desk of Hotel",
      "guidedTour": { "startHere": ["src/api/v1/*.controller.ts"] }
    }
    ```

### 2. Violations Report
**GET** `/__arch/violations`
*   **Target Audience**: Architects, CI Pipelines.
*   **Returns**: List of broken rules (e.g., Domain importing infrastructure).
*   **Use Case**: Run this in CI to fail builds if architecture degrades.

### 3. Service State (Graph)
**GET** `/__arch/state`
*   **Target Audience**: Senior Engineers, Debugging.
*   **Returns**: Who depends on me? Who do I depend on?

### 4. Flow Models
**GET** `/__arch/flow`
*   **Target Audience**: Everyone.
*   **Returns**: Static diagrams of complex async flows (Kafka, Outbox, CQRS).

### 5. Deep Health
**GET** `/__arch/health`
*   **Returns**: `UP` or `DOWN`.
*   **Logic**: Process is running + DB Connected + Kafka Connected + Architecture is Clean.

## 🚀 How to Use (curl)
Since this is an API, you can curl it locally:

```bash
# Check Master Learning Explanation
curl http://localhost:3333/__arch/explain

# Check for VIOLATIONS
curl http://localhost:3333/__arch/violations
```

## 🔧 Auto-Registration
This system is **automatically injected** into every service's `bootstrap.ts` via `@platform/architecture-intelligence/register`.
Do NOT remove the following line:

```typescript
registerArchitecture(app, { serviceName: '...', enabled: isDev })
```

If you remove it, the **Architecture Linter** will fail your build.
