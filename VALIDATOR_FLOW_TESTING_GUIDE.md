# Validator Flow: Implementation & Testing Guide

This document outlines the end-to-end Validator Flow (Phases 1-4) and provides the necessary payloads for testing the integration.

---

## 1. Flow Overview

| Phase | Description | Key Action | Service Involved |
| :--- | :--- | :--- | :--- |
| **Phase 1** | Email Verification | User verifies identity specifically for 'validator' role. | Accounts, Notification |
| **Phase 2** | Nomination Submission | User submits a detailed professional application. | Accounts |
| **Phase 3** | Admin Dashboard Sync | Application appears on Admin Dashboard for review. | Admin-Accounts |
| **Phase 4** | Automated Onboarding | Admin approves -> User account and credentials generated. | Admin, Accounts, Notification |

---

## 2. API Reference & Testing Payloads

### Phase 1: Initiate Verification
**Endpoint**: `POST /api/v1/accounts/initiate-verify`
**Goal**: Receive a verification email with the "Validator" template.

**Payload**:
```json
{
  "email": "test_validator_user@yopmail.com",
  "role": "validator"
}
```

---

### Phase 2: Submit Nomination
**Endpoint**: `POST /api/v1/accounts/validator/nomination`
**Goal**: Persist the application and sync it to the admin service.
**Prerequisite**: The email must be verified in the `email_verifications` table with `context='validator'`.

**Payload**:
```json
{
  "email": "test_validator_user@yopmail.com",
  "firstName": "Satoshi",
  "lastName": "Nakamoto",
  "mobileNumber": "+19876543210",
  "country": "Japan",
  "timeZone": "JST",
  "currentAffiliation": "Bitcoin Foundation",
  "yearOfExp": "15",
  "motivationStatement": "I want to ensure network decentralization and security.",
  "primaryDomain": ["Blockchain Development", "Cryptography"],
  "secondaryDomain": ["Peer-to-Peer Networks"],
  "preferredReviewType": ["Technical Review", "Economic Modeling"],
  "highestQualification": "PhD in Computer Science",
  "validatorType": "Individual",
  "availability": "Full-time",
  "priorReviewingExp": true,
  "linkedInUrl": "https://linkedin.com/in/satoshin",
  "githubUrl": "https://github.com/bitcoin",
  "policyAcceptance": {
    "codeOfConduct": true,
    "conflictOfInterestPolicy": true,
    "rewardAndSlashingPolicy": true,
    "dataPrivacyPolicy": true
  },
  "finalConfirmation": true
}
```

---

### Phase 3: Admin Review
**Endpoint**: `PATCH /api/v1/admin-accounts/nominations/{id}/status`
**Goal**: Update status to `UNDER_REVIEW`, `APPROVED`, or `REJECTED`.

**Payload (Update to Under Review)**:
```json
{
  "status": "UNDER_REVIEW",
  "adminRemarks": "Evaluating credentials and Github contributions."
}
```

**Payload (Approval - Triggers Onboarding)**:
```json
{
  "status": "APPROVED",
  "adminRemarks": "Welcome to the network! Excellent profile."
}
```

---

### Phase 4: Verification of Success
Once the status is updated to **APPROVED** in Phase 3, you should verify the following:

1.  **Local User Record**: A new record should exist in the `user-service.users` table.
    *   **Verify Query**: `SELECT email, role, status FROM users WHERE email = 'test_validator_user@yopmail.com';`
2.  **Keycloak**: The user should be registered in the Keycloak realm.
3.  **Notification**: The user should receive an email containing their **temporary password** and a login link.

---

## 3. Helpful Database Checks

### Check sync status in Admin DB:
```sql
-- Run in admin-service database
SELECT email, status, "firstName" FROM validator_nominations ORDER BY "createdAt" DESC LIMIT 5;
```

### Check if Onboarding happened in User DB:
```sql
-- Run in user-service database
SELECT email, role, "emailVerified", status FROM users WHERE role = 'validator';
```
