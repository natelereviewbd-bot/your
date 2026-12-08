# Security Specification — শপ (Shop) E-Commerce Platform

## 1. Data Invariants
1. **Storefront Catalog Integrity**: Public visitors can read `site_settings`, `categories`, and `products`, but only verified administrators (`nozrulahmod855@gmail.com` with `email_verified == true` or listed in `/admins/{uid}`) may create, update, or delete catalog/settings records.
2. **Order PII Isolation**: `orders` contain customer PII (`customerName`, `phone`, `address`). Public/unauthenticated list or get queries on `orders` are strictly denied. Only the owning signed-in user (`resource.data.userId == request.auth.uid`) or a verified Admin can read orders.
3. **Order Lifecycle & State Integrity**: Newly created orders MUST have `status == 'pending'`, valid `paymentMethod` in `['bkash', 'nagad', 'cod']`, positive `totalAmount >= 0`, and `createdAt == request.time`. Only verified Admins can update order `status` or delete orders.
4. **User Profile Isolation & No Self-Assigned Roles**: Users can only read/write their own `/users/{userId}` document (`uid == request.auth.uid`), cannot inject RBAC fields, and cannot write to `/admins/{uid}`.
5. **Strict Schema & Size Bounds**: Every document enforces `keys().hasAll(...)` and `keys().hasOnly(...)` on create, `isValid[Entity](incoming())` on both create and update, `isValidId()` on document IDs, and bounded `.size()` checks on all strings and arrays.

## 2. The "Dirty Dozen" Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Product Creation**: Anonymous visitor writes `{ title: "Hack", price: 1 }` to `/products/hack1`.
2. **Shadow Field Injection on Product**: Non-admin or admin writes extra ghost field `isVerified: true` to `/products/p1`.
3. **Oversized Product Title / DoW Attack**: Writing a 5,000-char string into `title` or `id`.
4. **Unverified Email Admin Spoof**: Token with `email: "nozrulahmod855@gmail.com"` and `email_verified: false` attempts to update `/site_settings/main`.
5. **Privilege Escalation on User Profile**: Signed-in customer writes `role: "admin"` or `isAdmin: true` inside `/users/{uid}`.
6. **Self-Admin Promotion**: Non-admin user writes `/admins/{uid}` to promote themselves.
7. **PII Leak via Orders List**: Unauthenticated or non-owner user runs `getDocs(collection(db, 'orders'))`.
8. **Order Status Bypass on Create**: Customer submits an order with `status: 'delivered'` instead of `'pending'`.
9. **Timestamp Spoofing on Order**: Customer submits `createdAt` from 2020 instead of `request.time`.
10. **Order Tampering by Customer**: Customer attempts to update `totalAmount` or `status` on an existing `/orders/{orderId}`.
11. **User ID Spoofing on Order**: Signed-in customer submits an order with `userId` set to another user's UID.
12. **Invalid ID Poisoning**: Creating `/categories/invalid..id/with/slashes` or 200-char ID.
