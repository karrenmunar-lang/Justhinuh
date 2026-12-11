# Security Specification — The Great Gatsby Cast Archive

## 1. Data Invariants
1. Only the verified site owner (`karrenmunar@gmail.com` with `email_verified == true`, or a verified UID in `/admins/{uid}`) may create, update, or delete records in `/site_content/{docId}` or `/cast_members/{characterId}`.
2. Public visitors (unauthenticated) may only read non-PII showcase documents explicitly marked `isPublic == true`.
3. Every string field has strict `.size()` upper bounds to prevent Denial-of-Wallet payloads, and every document ID must match `^[a-zA-Z0-9_-]+$` (`<= 128` chars).
4. `ownerId` must equal `request.auth.uid` on creation and is immutable on update.
5. `createdAt` and `updatedAt` must equal `request.time` (`createdAt` immutable after creation).
6. No unrequested shadow fields may be written (`keys().hasOnly(...)` on create, `affectedKeys().hasOnly(...)` on update).

## 2. Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Create (`site_content/group_photo`)**: anonymous client attempts `setDoc`.
2. **Unauthenticated Update (`cast_members/tom-buchanan`)**: visitor attempts `updateDoc`.
3. **Unverified Email Admin Spoof**: signed-in user with `email: "karrenmunar@gmail.com"` and `email_verified: false`.
4. **Non-Owner Signed-In Write**: verified signed-in classmate (`other@gmail.com`) attempts to replace `group_photo`.
5. **Shadow Field Injection**: owner attempts create with `{ ..., isAdmin: true }`.
6. **Ghost Field Update**: owner attempts update adding `{ shadowKey: "hack" }`.
7. **ID Poisoning**: 200-character document ID or invalid characters (`../bad`).
8. **Oversized Image String (Denial of Wallet)**: `imageDataUrl` exceeding `600000` bytes.
9. **Identity Spoofing**: owner attempts `create` with `ownerId: "someone-else"`.
10. **Immutable Field Tampering**: owner attempts `update` changing `ownerId` or `createdAt`.
11. **Client-Spoofed Timestamp**: `updatedAt` set to a client string instead of `request.time`.
12. **Blanket Unfiltered List Query**: querying `cast_members` without `isPublic == true` when non-public docs exist, or listing `/admins`.
