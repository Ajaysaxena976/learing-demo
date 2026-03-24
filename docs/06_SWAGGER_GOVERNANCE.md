# Swagger & API Governance

This document outlines the strict rules for using Swagger (OpenAPI) and handling API versions within the Magnum Platform.

## 1. Classification of Services

We strictly distinguish between **Front-Facing** and **Internal** services.

### ✅ Front-Facing Services (Swagger Enabled)
These services act as the entry point for the frontend, mobile apps, or 3rd party integrations. They MUST expose specific OpenAPI documentation.

- `accounts`
- `admin`
- `admin-accounts`
- `master-learning`
- `gateway` (Aggregator)

### ❌ Internal Services (Swagger FORBIDDEN)
These services are backend processors, workers, or private domain logic. They communicate via Kafka or internal Grpc/HTTP calls that are NOT exposed to the public internet.

- `wallet`
- `admin-wallet`
- `engine`
- `reports`
- `notification`
- `courses`
- `decentralized-learning`
- `private-dec`
- `public-dec`
- `depin-backend`
- `dr-projection-service`

## 2. API Versioning Strategy

All public APIs must follow Semantic Versioning in the URL path: `/api/v{major}/...`

### Rules
1. **Gateway Enforcement**: The Gateway rejects any request without a version prefix (e.g. `/api/accounts` -> 404).
2. **Service Routing**: Individual services define routes under `/api/v1/...`.
3. **Header Injection**: The Gateway injects `X-API-Version: v1` to downstream services for auditing.

## 3. OpenAPI Standards

- **Location**: `src/api/v1/openapi.ts`
- **Schemas**: `src/api/v1/dtos/schemas.ts` or individual DTO files.
- **Naming**:
    - Requests: `{Action}Request` (e.g. `CreateUserRequest`)
    - Responses: `{Action}Response` or `{Entity}Response` (e.g. `UserResponse`)

## 4. Shared Utility (@platform/swagger-utils)

We use a shared library to generate Swagger docs.
**Constraint**: Only services tagged `layer:api` may import this library. `layer:internal` services will fail linting if they attempt to use it.

## 5. Contract Testing

We use `jest-openapi` to enforce that our code matches our documentation.
- **Workflow**:
    1. Build generates `openapi.json`.
    2. Tests run `expect(res).toSatisfyApiSpec()`.
    3. Any deviation causes CI failure.

## 6. How to Add a New API
1. Create controller in `src/api/v1/controllers/`.
2. Define Request/Response DTOs in `src/api/v1/dtos/`.
3. Add `@openapi` annotations to the controller method.
4. Add route in `src/api/v1/routes.ts`.
5. Run `npm run test:contract` (managed via `scripts/test-contracts.ps1`).
