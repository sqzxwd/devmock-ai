import crypto from 'node:crypto';

export type ProPlanId = 'monthly' | 'annual';

export interface ProPlanSpec {
  id: ProPlanId;
  label: string;
  unitPriceUsd: number;
  billingCycle: 'month' | 'year';
  summary: string;
}

export interface PromoSpec {
  code: string;
  discountPercent: number;
  minQuantity: number;
  maxRedemptions: number;
  description: string;
}

export interface ProQuote {
  planId: ProPlanId;
  planLabel: string;
  billingCycle: 'month' | 'year';
  quantity: number;
  unitPriceUsd: number;
  subtotalUsd: number;
  promoCode: string | null;
  discountPercent: number;
  discountUsd: number;
  totalUsd: number;
  promoRemaining: number | null;
  role: 'candidate';
  planTier: 'free';
}

export interface ProOrderRecord extends ProQuote {
  id: string;
  ownerSessionId: string;
  email: string;
  status: 'confirmed';
  deliveryMode: 'web3forms' | 'server-receipt';
  createdAt: string;
}

export const MIN_SEATS = 1;
export const MAX_SEATS = 10;

export const SERVER_PRO_PLANS: Record<ProPlanId, ProPlanSpec> = {
  monthly: {
    id: 'monthly',
    label: 'Monthly',
    unitPriceUsd: 12,
    billingCycle: 'month',
    summary: 'Flexible month-to-month access',
  },
  annual: {
    id: 'annual',
    label: 'Annual',
    unitPriceUsd: 96,
    billingCycle: 'year',
    summary: 'Only $8/mo per seat · Best for active job loops',
  },
};

export const DEFAULT_PROMOS: PromoSpec[] = [
  {
    code: 'EARLY20',
    discountPercent: 20,
    minQuantity: 1,
    maxRedemptions: 50,
    description: '20% off early access discount',
  },
  {
    code: 'TEAM30',
    discountPercent: 30,
    minQuantity: 2,
    maxRedemptions: 20,
    description: '30% off for 2+ team seats',
  },
];

const FORBIDDEN_CLIENT_OVERRIDE_KEYS = new Set([
  'role',
  'userrole',
  'isadmin',
  'admin',
  'tier',
  'plantier',
  'price',
  'unitprice',
  'unitpriceusd',
  'subtotal',
  'subtotalusd',
  'discount',
  'discountusd',
  'discountpercent',
  'total',
  'totalusd',
  'amount',
  'currency',
  'ownersessionid',
  'sessionid',
]);

const SENSITIVE_EXACT_PATHS = new Set([
  '/.env',
  '/.gitignore',
  '/package.json',
  '/package-lock.json',
  '/bun.lock',
  '/bun.lockb',
  '/tsconfig.json',
  '/vite.config.ts',
  '/server.ts',
  '/metadata.json',
]);

const PROMO_REGEX = /^[A-Z0-9_-]{3,24}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function safeNormalizePathname(rawUrlPath: string): string {
  const pathOnly = rawUrlPath.split('?')[0].split('#')[0];
  let decoded = pathOnly;
  try {
    decoded = decodeURIComponent(pathOnly);
  } catch {
    decoded = pathOnly;
  }
  const normalized = decoded.replace(/\\/g, '/').replace(/\/+/g, '/').toLowerCase();
  if (normalized.length > 1 && normalized.endsWith('/')) {
    return normalized.slice(0, -1);
  }
  return normalized;
}

export function isSensitiveFilePath(rawUrlPath: string, isProduction = false): boolean {
  const p = safeNormalizePathname(rawUrlPath);
  if (
    p === '/.env' ||
    p.startsWith('/.env.') ||
    p.includes('/.env/') ||
    p === '/.git' ||
    p.startsWith('/.git/') ||
    p.startsWith('/.aistudio') ||
    (isProduction && p.startsWith('/node_modules'))
  ) {
    return true;
  }
  return SENSITIVE_EXACT_PATHS.has(p);
}

export function isAdminPath(rawUrlPath: string): boolean {
  const p = safeNormalizePathname(rawUrlPath);
  return p === '/admin' || p.startsWith('/admin/');
}

export function verifyBearerAdminToken(
  authHeader: string | undefined,
  configuredToken: string | undefined
): boolean {
  if (!configuredToken || configuredToken.length < 16 || !authHeader) {
    return false;
  }
  const match = /^Bearer\s+(.+)$/i.exec(authHeader.trim());
  if (!match) return false;
  const providedBuf = Buffer.from(match[1], 'utf8');
  const expectedBuf = Buffer.from(configuredToken, 'utf8');
  if (providedBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(providedBuf, expectedBuf);
}

export function findForbiddenClientOverrides(body: unknown): string[] {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return [];
  return Object.keys(body as Record<string, unknown>).filter((key) =>
    FORBIDDEN_CLIENT_OVERRIDE_KEYS.has(key.toLowerCase())
  );
}

export function validateSeatQuantity(rawQuantity: unknown): number | null {
  if (typeof rawQuantity !== 'number' || !Number.isInteger(rawQuantity)) {
    return null;
  }
  if (rawQuantity < MIN_SEATS || rawQuantity > MAX_SEATS) {
    return null;
  }
  return rawQuantity;
}

export function normalizeEmail(rawEmail: unknown): string | null {
  if (typeof rawEmail !== 'string') return null;
  const trimmed = rawEmail.trim().toLowerCase();
  if (trimmed.length < 5 || trimmed.length > 254 || !EMAIL_REGEX.test(trimmed)) {
    return null;
  }
  return trimmed;
}

export function normalizePromoCode(rawCode: unknown): string | null {
  if (rawCode === undefined || rawCode === null || rawCode === '') {
    return null;
  }
  if (typeof rawCode !== 'string') return '__INVALID__';
  const normalized = rawCode.trim().toUpperCase();
  if (!normalized) return null;
  if (!PROMO_REGEX.test(normalized)) return '__INVALID__';
  return normalized;
}

export function createSessionSigner(secretInput?: string) {
  const secret =
    secretInput && secretInput.length >= 16
      ? secretInput
      : crypto.randomBytes(32).toString('hex');

  function sign(sessionId: string): string {
    const sig = crypto
      .createHmac('sha256', secret)
      .update(sessionId)
      .digest('base64url');
    return `${sessionId}.${sig}`;
  }

  function verify(token: string | undefined): string | null {
    if (!token || typeof token !== 'string') return null;
    const dotIdx = token.indexOf('.');
    if (dotIdx <= 0) return null;
    const sessionId = token.slice(0, dotIdx);
    const providedSig = token.slice(dotIdx + 1);
    if (!/^[a-zA-Z0-9_-]{16,64}$/.test(sessionId) || !providedSig) {
      return null;
    }
    const expectedSig = crypto
      .createHmac('sha256', secret)
      .update(sessionId)
      .digest('base64url');
    const a = Buffer.from(providedSig, 'utf8');
    const b = Buffer.from(expectedSig, 'utf8');
    if (a.length !== b.length) return null;
    return crypto.timingSafeEqual(a, b) ? sessionId : null;
  }

  function parseCookie(cookieHeader: string | undefined, cookieName = 'devmock_sid'): string | null {
    if (!cookieHeader) return null;
    const parts = cookieHeader.split(';');
    for (const part of parts) {
      const idx = part.indexOf('=');
      if (idx === -1) continue;
      const name = part.slice(0, idx).trim();
      if (name === cookieName) {
        const rawVal = part.slice(idx + 1).trim();
        try {
          return verify(decodeURIComponent(rawVal));
        } catch {
          return verify(rawVal);
        }
      }
    }
    return null;
  }

  return { sign, verify, parseCookie };
}

export function createProStore(promoCatalog: PromoSpec[] = DEFAULT_PROMOS) {
  const promoState = new Map<
    string,
    PromoSpec & {
      usedCount: number;
      usedBySessions: Set<string>;
      usedByEmails: Set<string>;
    }
  >();

  for (const promo of promoCatalog) {
    promoState.set(promo.code.toUpperCase(), {
      ...promo,
      code: promo.code.toUpperCase(),
      usedCount: 0,
      usedBySessions: new Set<string>(),
      usedByEmails: new Set<string>(),
    });
  }

  const orders = new Map<string, ProOrderRecord>();

  function calculateQuote(params: {
    planId: unknown;
    quantity: unknown;
    promoCode?: unknown;
    sessionId: string;
    email?: string | null;
  }): { ok: true; quote: ProQuote } | { ok: false; status: number; error: string } {
    if (params.planId !== 'monthly' && params.planId !== 'annual') {
      return { ok: false, status: 400, error: 'Invalid subscription plan.' };
    }

    const validQty = validateSeatQuantity(params.quantity);
    if (validQty === null) {
      return {
        ok: false,
        status: 400,
        error: `Seat quantity must be a whole number between ${MIN_SEATS} and ${MAX_SEATS}.`,
      };
    }

    const plan = SERVER_PRO_PLANS[params.planId];
    const subtotalUsd = plan.unitPriceUsd * validQty;

    const normalizedPromo = normalizePromoCode(params.promoCode);
    if (normalizedPromo === '__INVALID__') {
      return {
        ok: false,
        status: 400,
        error: 'Promo code must be 3-24 letters, numbers, dashes, or underscores.',
      };
    }

    let discountPercent = 0;
    let promoRemaining: number | null = null;

    if (normalizedPromo) {
      const promo = promoState.get(normalizedPromo);
      if (!promo) {
        return { ok: false, status: 404, error: 'Promo code not found or expired.' };
      }
      if (promo.usedCount >= promo.maxRedemptions) {
        return {
          ok: false,
          status: 409,
          error: 'Promo code redemption limit has been reached.',
        };
      }
      if (validQty < promo.minQuantity) {
        return {
          ok: false,
          status: 400,
          error: `Promo code ${promo.code} requires at least ${promo.minQuantity} seats.`,
        };
      }
      if (promo.usedBySessions.has(params.sessionId)) {
        return {
          ok: false,
          status: 409,
          error: 'Promo code has already been used in this session.',
        };
      }
      if (params.email && promo.usedByEmails.has(params.email)) {
        return {
          ok: false,
          status: 409,
          error: 'Promo code has already been redeemed for this email address.',
        };
      }

      discountPercent = promo.discountPercent;
      promoRemaining = Math.max(0, promo.maxRedemptions - promo.usedCount);
    }

    const discountUsd = Math.round(((subtotalUsd * discountPercent) / 100) * 100) / 100;
    const totalUsd = Math.max(0, Math.round((subtotalUsd - discountUsd) * 100) / 100);

    return {
      ok: true,
      quote: {
        planId: plan.id,
        planLabel: plan.label,
        billingCycle: plan.billingCycle,
        quantity: validQty,
        unitPriceUsd: plan.unitPriceUsd,
        subtotalUsd,
        promoCode: normalizedPromo,
        discountPercent,
        discountUsd,
        totalUsd,
        promoRemaining,
        role: 'candidate',
        planTier: 'free',
      },
    };
  }

  function createOrder(params: {
    planId: unknown;
    quantity: unknown;
    promoCode?: unknown;
    email: unknown;
    sessionId: string;
    deliveryMode: 'web3forms' | 'server-receipt';
  }): { ok: true; order: ProOrderRecord } | { ok: false; status: number; error: string } {
    const validEmail = normalizeEmail(params.email);
    if (!validEmail) {
      return {
        ok: false,
        status: 400,
        error: 'Please enter a valid work email address.',
      };
    }

    const quoted = calculateQuote({
      planId: params.planId,
      quantity: params.quantity,
      promoCode: params.promoCode,
      sessionId: params.sessionId,
      email: validEmail,
    });

    if (!quoted.ok) {
      return quoted;
    }

    if (quoted.quote.promoCode) {
      const promo = promoState.get(quoted.quote.promoCode);
      if (!promo || promo.usedCount >= promo.maxRedemptions) {
        return {
          ok: false,
          status: 409,
          error: 'Promo code redemption limit has been reached.',
        };
      }
      promo.usedCount += 1;
      promo.usedBySessions.add(params.sessionId);
      promo.usedByEmails.add(validEmail);
      quoted.quote.promoRemaining = Math.max(0, promo.maxRedemptions - promo.usedCount);
    }

    if (orders.size > 5000) {
      const oldestKey = orders.keys().next().value;
      if (oldestKey) orders.delete(oldestKey);
    }

    const order: ProOrderRecord = {
      ...quoted.quote,
      id: `ORD-${crypto.randomBytes(6).toString('hex').toUpperCase()}`,
      ownerSessionId: params.sessionId,
      email: validEmail,
      status: 'confirmed',
      deliveryMode: params.deliveryMode,
      createdAt: new Date().toISOString(),
    };

    orders.set(order.id, order);
    return { ok: true, order };
  }

  function getOrderForOwner(
    orderId: string,
    requesterSessionId: string
  ): { ok: true; order: ProOrderRecord } | { ok: false; status: number; error: string } {
    const order = orders.get(orderId);
    if (!order || order.ownerSessionId !== requesterSessionId) {
      return {
        ok: false,
        status: 403,
        error: 'Order not found or belongs to a different session owner.',
      };
    }
    return { ok: true, order };
  }

  function getAdminAggregateSummary() {
    return {
      totalOrders: orders.size,
      promos: Array.from(promoState.values()).map((p) => ({
        code: p.code,
        usedCount: p.usedCount,
        maxRedemptions: p.maxRedemptions,
      })),
    };
  }

  return {
    calculateQuote,
    createOrder,
    getOrderForOwner,
    getAdminAggregateSummary,
  };
}
