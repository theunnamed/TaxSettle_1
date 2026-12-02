# TaxSettle Firestore Security Specification

## 1. Data Invariants
1. **Owner-Only Profile & PII Isolation**: A `UserProfile` at `/users/{userId}` may only be read, created, updated, or deleted by the authenticated user whose `request.auth.uid == userId` (with `email_verified == true` for writes, or Google OAuth verified session).
2. **Assessment Ownership & Immutability**: Every `AssessmentRecord` at `/users/{userId}/assessments/{assessmentId}` must have `ownerId == userId == request.auth.uid`, valid `id == assessmentId`, immutable `ownerId` and `createdAt`, and server-enforced `request.time` timestamps.
3. **Strict Schema Keys & Payload Bounds**: Every write must pass strict `keys().hasAll(...)` and `keys().hasOnly(...)` gates and enforce bounded string lengths (no 1MB resource poisoning).
4. **Verified Legal Reference Governance**: Only verified admins (`/admins/{uid}` or verified bootstrapped maintainer email) may write to `/legalReferences/{ruleId}`, and public reads are restricted to `isVerified == true` (admins can read drafts).
5. **No Client-Side Role Escalation**: Users cannot write to `/admins/{adminId}` or inject privileged fields into `/users/{userId}`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Cross-User Profile Read**: User B attempts `get(/users/userA)`. Expected: `PERMISSION_DENIED`.
2. **Cross-User Assessment List**: User B attempts `list(/users/userA/assessments)`. Expected: `PERMISSION_DENIED`.
3. **OwnerId Spoofing on Create**: User A writes `/users/userA/assessments/rec1` with `ownerId: "userB"`. Expected: `PERMISSION_DENIED`.
4. **Shadow Field Injection on Profile**: User A creates profile with extra `isAdmin: true` field. Expected: `PERMISSION_DENIED`.
5. **Shadow Field Injection on Assessment**: User A updates assessment with extra `approvedByBir: true` field. Expected: `PERMISSION_DENIED`.
6. **Self-Admin Escalation**: User A writes `/admins/userA`. Expected: `PERMISSION_DENIED`.
7. **Unverified Email Admin Spoof**: User with unverified email matching maintainer attempts write to `/legalReferences/rr30`. Expected: `PERMISSION_DENIED`.
8. **Timestamp Forgery**: User A creates assessment with client-backdated `createdAt`. Expected: `PERMISSION_DENIED`.
9. **Immutable Owner Mutation**: User A updates assessment changing `ownerId` or `createdAt`. Expected: `PERMISSION_DENIED`.
10. **ID Poisoning**: User A creates `/users/userA/assessments/bad$id!` or 500-char ID. Expected: `PERMISSION_DENIED`.
11. **Oversized String Exhaustion**: User A submits `displayName` exceeding 160 chars. Expected: `PERMISSION_DENIED`.
12. **Unverified Legal Reference Exposure**: Non-admin user attempts to read draft legal update where `isVerified == false`. Expected: `PERMISSION_DENIED`.
