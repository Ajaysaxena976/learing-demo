# 📡 API Versioning Strategy

To ensure platform stability and backwards compatibility for our frontend and external integration partners, the Magnum Platform follows a strict **URL-based Versioning** strategy.

---

## 🏗️ 1. Versioning Pattern
All public-facing microservices MUST expose their APIs under a versioned prefix:

`https://api.magnum.io/api/v{N}/{resource}`

- **v1**: Current stable production version.
- **v2 (experimental)**: New features or breaking changes currently in incubation.

### **Service Implementation**
In each microservice `bootstrap.ts` or `routes.ts`, the router should be prefixed:
```typescript
const router = Router();
app.use('/api/v1', routes);
```

---

## 🔄 2. Breaking Changes & Deprecation
A "Breaking Change" is any modification that requires a consumer to update their code.

### **What is Breaking?**
- Removing an endpoint.
- Renaming a field in a JSON response.
- Changing a required request parameter.
- Changing HTTP status codes (e.g., 201 ➔ 204).

### **Handling Breakage**
1. **Side-by-Side Deployment**: Deploy the new version (e.g., `v2`) as a separate set of routes while keeping `v1` functional.
2. **Sunset Header**: Advise consumers via the `Sunset` HTTP header when a version is deprecated.
3. **Grace Period**: Maintain deprecated versions for a minimum of 6 months.

---

## 📑 3. Swagger DTO Naming Convention
To ensure the generated TypeScript clients and documentation are consistent, all schemas in OpenAPI must follow this naming convention:

| Type | Pattern | Example |
| :--- | :--- | :--- |
| **Request Body** | `{Action}Request` | `RegisterUserRequest` |
| **Response Body** | `{Action}Response` | `RegisterUserResponse` |
| **Error Body** | `ErrorResponse` | `ErrorResponse` |
| **Shared Model** | `{Entity}Dto` | `UserDto` |

---

## 🧪 4. Contract Governance
- **OpenAPI as Source of Truth**: The spec is generated from code, but the code must be validated against the "Desired Spec" in CI.
- **Contract Tests**: Every front-facing service must have an integration test that validates the `/docs/openapi.json` is valid and matches the actual route handlers.

---
*Magnum Architecture Guild*
