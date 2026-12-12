# Security Specification — Mundo Curioso

## 1. Data Invariants
- A `FamilyProfile` document at `/families/{familyId}` can only be read, created, updated, or deleted by the authenticated, email-verified user whose `request.auth.uid == familyId` and `ownerId == request.auth.uid`.
- Every `ChildProfile`, `ProgressLog`, and `CustomActivity` document under `/families/{familyId}` MUST belong to an existing `FamilyProfile` (`exists(/databases/$(database)/documents/families/$(familyId))`), have `ownerId == request.auth.uid`, and match the parent family owner.
- Immutable ownership and creation timestamps (`ownerId`, `createdAt`) cannot be altered on update, and `updatedAt` / `completedAt` must equal `request.time`.
- PII (`parentEmail`, `parentPin`) lives exclusively on `/families/{familyId}` and is strictly inaccessible to any other user.
- Bounded arrays (`unlockedStickers.size() <= 40`, `masteredTopics.size() <= 80`, `items.size() <= 8`) and bounded strings prevent payload exhaustion.

## 2. Adversarial Payloads ("Dirty Dozen")
1. Cross-family read: User B requests `GET /families/userA`. Must return `PERMISSION_DENIED`.
2. Unverified email write: User with `email_verified: false` attempts `CREATE /families/{uid}`. Must return `PERMISSION_DENIED`.
3. Owner spoofing: User A attempts `CREATE /families/{userA}` with `ownerId: "userB"`. Must return `PERMISSION_DENIED`.
4. Shadow/ghost field injection: User A attempts `CREATE /families/{userA}` with extra field `isAdmin: true`. Must return `PERMISSION_DENIED`.
5. Invalid PIN format: User A attempts `UPDATE /families/{userA}` with `parentPin: "abcd"`. Must return `PERMISSION_DENIED`.
6. Poisoned ID path: User A attempts `CREATE /families/{userA}/children/bad$id!`. Must return `PERMISSION_DENIED`.
7. Orphaned child record: User A attempts `CREATE /families/{userA}/children/c1` before `/families/{userA}` exists. Must return `PERMISSION_DENIED`.
8. Immutable field tampering: User A attempts `UPDATE /families/{userA}/children/c1` modifying `ownerId` or `createdAt`. Must return `PERMISSION_DENIED`.
9. Client timestamp forgery: User A attempts `CREATE /families/{userA}/progressLogs/l1` with a past timestamp instead of `request.time`. Must return `PERMISSION_DENIED`.
10. Unbounded array exhaustion: User A attempts `UPDATE /families/{userA}/children/c1` with 100 items in `unlockedStickers`. Must return `PERMISSION_DENIED`.
11. Unauthenticated list query: Unauthenticated client queries `/families/{uid}/children`. Must return `PERMISSION_DENIED`.
12. Wrong type value poisoning on update: User A attempts `UPDATE /families/{userA}/children/c1` setting `stars: "999"` instead of an int. Must return `PERMISSION_DENIED`.
