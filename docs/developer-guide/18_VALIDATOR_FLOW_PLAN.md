# Validator Registration Flow Plan

## 1. Overview
The Validator Registration Flow is a specialized onboarding process for network validators. Unlike standard users, validators must undergo a strict verification and nomination process before receiving system access.

**Key Requirements:**
1.  **Strict Email Verification** prior to data submission.
2.  **Detailed Nomination Form** capturing professional and academic credentials.
3.  **Admin Approval Workflow** (Submitted -> Under Review -> Approved/Rejected).
4.  **Automated Credential Generation** upon approval for security.

## 2. Architecture & Services

*   **Accounts Service**: 
    *   Manages `ValidatorNomination` persistence.
    *   Handles Email Verification (reusing `initiate-verify` with role distinction).
    *   Generates credentials and Identity User upon approval.
*   **Admin Service**: 
    *   Provides Dashboard APIs to listing and managing nominations.
*   **Notification Service**: 
    *   Sends `VALIDATOR_VERIFICATION` and `VALIDATOR_APPROVED` emails.

## 3. Database Schema Updates (Accounts Service)

We will introduce a `ValidatorNomination` table to store the application state. High-level identity fields are stored as columns, while the extensive survey/profile data is stored in `nomination_details` for flexibility.

### New Model: `ValidatorNomination`
```prisma
model ValidatorNomination {
  id                String           @id @default(uuid())
  email             String           @unique
  firstName         String
  lastName          String
  mobileNumber      String?
  country           String?
  
  // Structured Nomination Data
  nominationDetails Json             
  // Structure of nominationDetails:
  // {
  //   timeZone: string,
  //   currentAffiliation: string,
  //   yearOfExp: string,
  //   motivationStatement: string,
  //   primaryDomain: string[],
  //   secondaryDomain: string[],
  //   preferredReviewType: string[],
  //   highestQualification: string,
  //   validatorType: string,
  //   availability: string,
  //   priorReviewingExp: boolean,
  //   linkedInUrl: string,
  //   githubUrl: string,
  //   googleScholarUrl: string,
  //   researchPublicationUrl: string,
  //   institutionAffiliationUrl: string,
  //   researchProfileLink: string,
  //   portfolioLink: string,
  //   contentChannel: string, // youtube/contentChannel
  //   daoGovernanceParticipation: boolean,
  //   communityLeadershipProof: string,
  //   policyAcceptance: {
  //     codeOfConduct: boolean,
  //     conflictOfInterestPolicy: boolean,
  //     rewardAndSlashingPolicy: boolean,
  //     dataPrivacyPolicy: boolean,
  //     finalConfirmation: boolean
  //   }
  // }

  status            NominationStatus @default(SUBMITTED)
  adminRemarks      String?          // For rejection/approval notes
  
  createdAt         DateTime         @default(now())
  updatedAt         DateTime         @updatedAt
  
  @@map("validator_nominations")
}

enum NominationStatus {
  SUBMITTED
  UNDER_REVIEW
  APPROVED
  REJECTED
}
```

## 4. Step-by-Step Implementation Plan

### Phase 1: Unified Email Verification
**Goal**: Use the existing verification flow but detect "Validator" intent to send the correct email template.

1.  **Update API**: `POST /api/v1/accounts/initiate-verify`
    *   **New Payload**: `{ email, role: 'validator' }` (Role is optional, defaults to User).
    *   **Logic Update**:
        *   Check `User` table for existing email (Reject if exists).
        *   Check `ValidatorNomination` table (Reject if already processing/approved).
        *   Generate Token -> Save to `EmailVerification` table.
        *   **Kafka Event**: `NOTIFICATION_SEND_EMAIL`
            *   If `role === 'validator'` -> Use Template `VALIDATOR_VERIFICATION`.
            *   Else -> Use Template `USER_VERIFICATION`.
    
2.  **API**: `POST /api/v1/accounts/verify-email`
    *   **Logic**: 
        *   Existing logic works (validates token against email).
        *   Frontend receives success -> Redirects to Nomination Form.

### Phase 2: Nomination Submission
**Goal**: Collect the detailed profile.

1.  **New API**: `POST /api/v1/accounts/validator/nomination`
    *   **Input**: 
        ```json
        {
          "email": "verified_email@example.com",
          "firstName": "John",
          "lastName": "Doe",
          "mobileNumber": "+1234567890",
          "country": "USA",
          "nominationDetails": { ...all_other_fields... }
        }
        ```
    *   **Logic**:
        *   **Pre-check**: Verify `email` exists in `EmailVerification` table AND `isVerified === true`.
        *   **Idempotency**: Check if `ValidatorNomination` already exists for this email.
        *   **Save**: Create record in `ValidatorNomination` with status `SUBMITTED`.
        *   **Event**: Emit `VALIDATOR_NOMINATION_SUBMITTED` (for Admin alerts).
    *   **Response**: `201 Created` { nominationId }.

### Phase 3: Admin Review & Status Management
**Goal**: Admin dashboard integration.

1.  **New API**: `GET /api/v1/admin-accounts/nominations`
    *   **Access**: Admin Only.
    *   **Logic**: Fetch paginated list from `ValidatorNomination`. Support filters (status, country).

2.  **New API**: `GET /api/v1/admin-accounts/nominations/{id}`
    *   **Access**: Admin Only.
    *   **Logic**: Get full details including the JSON dump.

3.  **New API**: `PATCH /api/v1/admin-accounts/nominations/{id}/status`
    *   **Input**: `{ status: "APPROVED" | "REJECTED" | "UNDER_REVIEW", remarks: "..." }`
    *   **Logic**: Update status. If `APPROVED`, trigger Phase 4.

### Phase 4: Automated Approval & Onboarding
**Goal**: Convert a Nomination into a functional User.

**Trigger**: Status transition to `APPROVED`.

**Logic**:
1.  **Account Creation**:
    *   Generate secure random password (e.g., 16 chars).
    *   Create `User` record:
        *   `email`: From nomination.
        *   `role`: `validator`.
        *   `password`: Hashed generated password.
        *   `status`: `ACTIVE`.
        *   `kycStatus`: `VERIFIED` (implied by Admin approval).
2.  **Keycloak Sync**: Register user in Keycloak (if enabled).
3.  **Notification**:
    *   Producer sends `NOTIFICATION_SEND_EMAIL`.
    *   Template: `VALIDATOR_APPROVED`.
    *   Variables: `{ firstName, email, password, loginLink }`.
4.  **Cleanup**: Update `ValidatorNomination` status to `APPROVED`.

## 5. Development Steps (Execution Order)

1.  **Database**: 
    *   Update schema.prisma in `accounts` service.
    *   Run `npx nx run accounts:prisma-migrate`.
2.  **Accounts Logic**:
    *   Modify `InitiateVerificationHandler` to accept and handle `role` param.
    *   Implement `SubmitValidatorNominationHandler`.
    *   Define DTOs for the massive nomination form.
3.  **Admin Logic**:
    *   Implement `GetNominationsHandler` and `UpdateNominationStatusHandler`.
4.  **Notification**:
    *   Register new email templates in Mailgun/Provider configuration.
