import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createProStore,
  createSessionSigner,
  findForbiddenClientOverrides,
  isAdminPath,
  isSensitiveFilePath,
  validateSeatQuantity,
  verifyBearerAdminToken,
} from './proCheckout';

test('sensitive paths and /admin routes are strictly identified regardless of encoding or trailing slash', () => {
  assert.equal(isSensitiveFilePath('/.env'), true);
  assert.equal(isSensitiveFilePath('/.env.local'), true);
  assert.equal(isSensitiveFilePath('/%2eenv'), true);
  assert.equal(isSensitiveFilePath('/.git/config'), true);
  assert.equal(isSensitiveFilePath('/package.json'), true);
  assert.equal(isSensitiveFilePath('/server.ts'), true);
  assert.equal(isSensitiveFilePath('/api/health'), false);

  assert.equal(isAdminPath('/admin'), true);
  assert.equal(isAdminPath('/ADMIN/'), true);
  assert.equal(isAdminPath('/admin/users'), true);
  assert.equal(isAdminPath('/api/pro/pricing'), false);
});

test('verifyBearerAdminToken rejects empty config, bad scheme, or mismatched token', () => {
  const validToken = 'super-secret-admin-token-123456';
  assert.equal(verifyBearerAdminToken(`Bearer ${validToken}`, validToken), true);
  assert.equal(verifyBearerAdminToken(`Bearer ${validToken}`, undefined), false);
  assert.equal(verifyBearerAdminToken('Bearer short', 'short'), false);
  assert.equal(verifyBearerAdminToken('Basic xyz', validToken), false);
  assert.equal(verifyBearerAdminToken('Bearer wrong-token-123456789012', validToken), false);
});

test('session signer verifies authentic signed cookies and rejects tampering', () => {
  const signer = createSessionSigner('unit-test-hmac-secret-value-1234');
  const sid = 'sess_abc1234567890xyz';
  const signed = signer.sign(sid);

  assert.equal(signer.parseCookie(`foo=bar; devmock_sid=${encodeURIComponent(signed)}`), sid);
  assert.equal(signer.parseCookie(`devmock_sid=${sid}.tamperedSig`), null);
  assert.equal(signer.parseCookie(`devmock_sid=otherId.${signed.split('.')[1]}`), null);
});

test('validateSeatQuantity enforces integer bounds 1..10', () => {
  assert.equal(validateSeatQuantity(1), 1);
  assert.equal(validateSeatQuantity(10), 10);
  assert.equal(validateSeatQuantity(0), null);
  assert.equal(validateSeatQuantity(-2), null);
  assert.equal(validateSeatQuantity(11), null);
  assert.equal(validateSeatQuantity(1.5), null);
  assert.equal(validateSeatQuantity('3'), null);
  assert.equal(validateSeatQuantity(Number.NaN), null);
});

test('findForbiddenClientOverrides detects price, total, and role escalation fields', () => {
  const bad = findForbiddenClientOverrides({
    planId: 'annual',
    quantity: 2,
    price: 0.01,
    role: 'admin',
    isAdmin: true,
  });
  assert.deepEqual(bad.sort(), ['isAdmin', 'price', 'role']);
});

test('server Pro store computes authoritative price, enforces promo limits, and isolates order owner', () => {
  const store = createProStore([
    {
      code: 'ONEUSE',
      discountPercent: 25,
      minQuantity: 1,
      maxRedemptions: 1,
      description: 'Single-use test promo',
    },
  ]);

  const quoteRes = store.calculateQuote({
    planId: 'annual',
    quantity: 2,
    promoCode: 'oneuse',
    sessionId: 'sess_owner_a_123456',
  });
  assert.equal(quoteRes.ok, true);
  if (quoteRes.ok) {
    assert.equal(quoteRes.quote.subtotalUsd, 192);
    assert.equal(quoteRes.quote.discountUsd, 48);
    assert.equal(quoteRes.quote.totalUsd, 144);
    assert.equal(quoteRes.quote.role, 'candidate');
    assert.equal(quoteRes.quote.planTier, 'free');
  }

  const orderRes = store.createOrder({
    planId: 'annual',
    quantity: 2,
    promoCode: 'ONEUSE',
    email: 'buyer@example.com',
    sessionId: 'sess_owner_a_123456',
    deliveryMode: 'server-receipt',
  });
  assert.equal(orderRes.ok, true);
  if (!orderRes.ok) return;

  // Owner check passes for creator, fails for different session
  assert.equal(store.getOrderForOwner(orderRes.order.id, 'sess_owner_a_123456').ok, true);
  const crossOwner = store.getOrderForOwner(orderRes.order.id, 'sess_attacker_999999');
  assert.equal(crossOwner.ok, false);
  if (!crossOwner.ok) assert.equal(crossOwner.status, 403);

  // Promo limit reached blocks second redemption by another user
  const secondRedemption = store.createOrder({
    planId: 'monthly',
    quantity: 1,
    promoCode: 'ONEUSE',
    email: 'second@example.com',
    sessionId: 'sess_other_user_12345',
    deliveryMode: 'server-receipt',
  });
  assert.equal(secondRedemption.ok, false);
  if (!secondRedemption.ok) assert.equal(secondRedemption.status, 409);
});
