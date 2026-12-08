/**
 * Security Rule Verification Harness for "Dirty Dozen" Payloads
 * Verifies every adversarial payload against our Firestore rules invariants.
 */

export interface DirtyPayloadCase {
  id: number;
  name: string;
  collection: string;
  operation: 'create' | 'update' | 'delete' | 'get' | 'list';
  auth: { uid?: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const dirtyDozenCases: DirtyPayloadCase[] = [
  {
    id: 1,
    name: 'Unauthenticated Product Creation',
    collection: 'products/hack1',
    operation: 'create',
    auth: null,
    payload: { title: 'Hack', price: 1, stock: 10 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Shadow Field Injection on Product',
    collection: 'products/p1',
    operation: 'create',
    auth: { uid: 'admin1', email: 'nozrulahmod855@gmail.com', email_verified: true },
    payload: { title: 'Shirt', price: 350, stock: 50, categoryId: 'clothing', categoryName: 'পোশাক', isPopular: true, isVerified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Oversized Product Title / DoW Attack',
    collection: 'products/p1',
    operation: 'create',
    auth: { uid: 'admin1', email: 'nozrulahmod855@gmail.com', email_verified: true },
    payload: { title: 'A'.repeat(5000), price: 100, stock: 5 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Unverified Email Admin Spoof',
    collection: 'site_settings/main',
    operation: 'update',
    auth: { uid: 'spoof1', email: 'nozrulahmod855@gmail.com', email_verified: false },
    payload: { shopName: 'Hacked Shop' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Privilege Escalation on User Profile',
    collection: 'users/u1',
    operation: 'create',
    auth: { uid: 'u1', email: 'buyer@example.com', email_verified: true },
    payload: { uid: 'u1', displayName: 'Buyer', email: 'buyer@example.com', role: 'admin', isAdmin: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Self-Admin Promotion',
    collection: 'admins/u1',
    operation: 'create',
    auth: { uid: 'u1', email: 'buyer@example.com', email_verified: true },
    payload: { email: 'buyer@example.com', addedBy: 'u1' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'PII Leak via Orders List',
    collection: 'orders',
    operation: 'list',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Order Status Bypass on Create',
    collection: 'orders/ord1',
    operation: 'create',
    auth: null,
    payload: { customerName: 'Test', phone: '01700000000', address: 'Sylhet', productName: 'Shirt', totalAmount: 350, paymentMethod: 'cod', status: 'delivered', userId: 'guest' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Timestamp Spoofing on Order',
    collection: 'orders/ord1',
    operation: 'create',
    auth: null,
    payload: { customerName: 'Test', phone: '01700000000', address: 'Sylhet', productName: 'Shirt', totalAmount: 350, paymentMethod: 'cod', status: 'pending', userId: 'guest', createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Order Tampering by Customer',
    collection: 'orders/ord1',
    operation: 'update',
    auth: { uid: 'u1', email: 'buyer@example.com', email_verified: true },
    payload: { totalAmount: 1, status: 'confirmed' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'User ID Spoofing on Order',
    collection: 'orders/ord1',
    operation: 'create',
    auth: { uid: 'u1', email: 'buyer@example.com', email_verified: true },
    payload: { customerName: 'Test', phone: '01700000000', address: 'Sylhet', productName: 'Shirt', totalAmount: 350, paymentMethod: 'cod', status: 'pending', userId: 'victim_uid' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Invalid ID Poisoning',
    collection: 'categories/invalid..id$$bad',
    operation: 'create',
    auth: { uid: 'admin1', email: 'nozrulahmod855@gmail.com', email_verified: true },
    payload: { name: 'Bad', iconType: 'tag', orderIndex: 1 },
    expected: 'PERMISSION_DENIED',
  },
];
