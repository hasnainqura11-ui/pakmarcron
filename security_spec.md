# Pak Macron Engineering Firestore Security Specification

## 1. Data Invariants
1. Public catalog collections (`/equipment`, `/projects`, `/media`) are readable without PII exposure, and writable strictly by verified admins (`isAdmin()`).
2. Customer PII collections (`/bookings`, `/quotes`) require verified Google authentication (`email_verified == true`), enforce `ownerId == request.auth.uid` on creation, and restrict `get` and `list` strictly to the owning user or an admin.
3. All document IDs match `^[a-zA-Z0-9_\-]+$` (`<= 128` chars), all strings carry explicit `.size()` upper bounds, and all `createdAt` / `updatedAt` timestamps must match `request.time`.
4. Non-admin booking owners may only cancel their own `pending` booking (`affectedKeys().hasOnly(['status', 'updatedAt'])` and `status == 'cancelled'`); terminal states (`completed`, `cancelled`) cannot be modified by non-admins.
5. Admin privilege escalation is blocked: `/admins/{adminUid}` and `/adminEmails/{adminEmail}` can only be written by the bootstrapped verified super-admins (`hasnainqura11@gmail.com`, `hasnainali.hasnainq11@gmail.com`), and `isAdmin()` strictly mandates `email_verified == true`.
6. Unauthorized Google sign-in attempts at `/admin` can log an `accessRequests/{email}` entry only for their own verified Google email with `status == 'pending'`; only super-admins can list, approve, or delete access requests.

## 2. Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. Unauthenticated write to `/equipment/hacked`
2. Verified non-admin user creating `/equipment/hacked`
3. Unverified email admin token writing to `/projects/fake`
4. Shadow field injection on `/bookings/{id}` (`isAdmin: true` or `extraKey: 1`)
5. Spoofed `ownerId` on `/bookings/{id}` (`ownerId != request.auth.uid`)
6. Client-forged `createdAt` timestamp not equal to `request.time` on `/bookings/{id}`
7. Non-owner user attempting `get` or `list` on another user's `/bookings/{id}`
8. Non-owner user attempting `list` on `/quotes` without `where('ownerId', '==', uid)`
9. Oversized `id` path variable (`> 128` chars or containing invalid symbols) on `/media/{id}`
10. Non-admin mutating `status: 'confirmed'` or modifying a `'completed'` booking
11. Non-super-admin writing to `/admins/{uid}` or `/adminEmails/{email}` to escalate privileges
12. Unbounded string payload (`description > 600` chars or `dataUrl > 400000` chars) or non-super-admin self-approving `/accessRequests/{email}` with `status: 'approved'`
