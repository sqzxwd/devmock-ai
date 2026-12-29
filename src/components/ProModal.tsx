import { useCallback, useEffect, useState } from 'react';
import { Check, CheckCircle2, Loader2, Minus, Plus, ShieldCheck, Tag, X } from 'lucide-react';
import { UI_COPY } from '../data/i18n';
import type { AppLocale } from '../types/interview';

type ProPlanId = 'monthly' | 'annual';

interface ProModalProps {
  isOpen: boolean;
  locale: AppLocale;
  onClose: () => void;
}

interface ServerPlanInfo {
  id: ProPlanId;
  label: string;
  unitPriceUsd: number;
  billingCycle: 'month' | 'year';
  summary: string;
}

interface ServerQuote {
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

interface ServerOrderReceipt extends ServerQuote {
  id: string;
  email: string;
  status: 'confirmed';
  deliveryMode: 'web3forms' | 'server-receipt';
  createdAt: string;
}

const INITIAL_PLANS: Record<ProPlanId, ServerPlanInfo> = {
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

export function ProModal({ isOpen, locale, onClose }: ProModalProps) {
  const [plans, setPlans] = useState<Record<ProPlanId, ServerPlanInfo>>(INITIAL_PLANS);
  const [minSeats, setMinSeats] = useState(1);
  const [maxSeats, setMaxSeats] = useState(10);

  const [selectedPlan, setSelectedPlan] = useState<ProPlanId>('annual');
  const [quantity, setQuantity] = useState(1);
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoNotice, setPromoNotice] = useState<string | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);

  const [quote, setQuote] = useState<ServerQuote | null>(null);
  const [isQuoting, setIsQuoting] = useState(false);

  const [userEmail, setUserEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<ServerOrderReceipt | null>(null);
  const [receiptVerified, setReceiptVerified] = useState(false);

  const copy = UI_COPY[locale].pro;

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  const fetchServerQuote = useCallback(
    async (planId: ProPlanId, seats: number, promoCode: string | null) => {
      setIsQuoting(true);
      setPromoError(null);
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 6000);

      try {
        const res = await fetch('/api/pro/quote', {
          method: 'POST',
          signal: controller.signal,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            planId,
            quantity: seats,
            promoCode: promoCode ?? '',
          }),
        });
        const data = await res.json().catch(() => null);
        if (!res.ok || !data?.quote) {
          if (promoCode) {
            setPromoError(
              data?.error ||
                (locale === 'ru'
                  ? 'Не удалось применить промокод.'
                  : 'Unable to apply promo code.')
            );
            setAppliedPromo(null);
            setPromoNotice(null);
          }
          return;
        }
        setQuote(data.quote as ServerQuote);
        if (data.quote.promoCode) {
          setPromoNotice(
            locale === 'ru'
              ? `${data.quote.promoCode} применён (-${data.quote.discountPercent}%, осталось ${data.quote.promoRemaining ?? 0})`
              : `${data.quote.promoCode} applied (-${data.quote.discountPercent}%, ${data.quote.promoRemaining ?? 0} left)`
          );
        } else {
          setPromoNotice(null);
        }
      } catch {
        if (promoCode) {
          setPromoError(
            locale === 'ru'
              ? 'Не удалось проверить промокод на сервере.'
              : 'Could not verify promo code with the server.'
          );
        }
      } finally {
        window.clearTimeout(timeoutId);
        setIsQuoting(false);
      }
    },
    [locale]
  );

  useEffect(() => {
    if (!isOpen) return;
    const controller = new AbortController();
    fetch('/api/pro/pricing', { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.ok && Array.isArray(data.plans)) {
          const nextPlans = { ...INITIAL_PLANS };
          for (const p of data.plans as ServerPlanInfo[]) {
            if (p.id === 'monthly' || p.id === 'annual') {
              nextPlans[p.id] = p;
            }
          }
          setPlans(nextPlans);
          if (typeof data.minSeats === 'number') setMinSeats(data.minSeats);
          if (typeof data.maxSeats === 'number') setMaxSeats(data.maxSeats);
        }
      })
      .catch(() => {
        // Keep initial pricing labels if offline
      });

    return () => controller.abort();
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || confirmedOrder) return;
    void fetchServerQuote(selectedPlan, quantity, appliedPromo);
  }, [isOpen, selectedPlan, quantity, appliedPromo, confirmedOrder, fetchServerQuote]);

  if (!isOpen) return null;

  const activePlanInfo = plans[selectedPlan];
  const fallbackSubtotal = activePlanInfo.unitPriceUsd * quantity;
  const displayedSubtotal = quote ? quote.subtotalUsd : fallbackSubtotal;
  const displayedDiscount = quote ? quote.discountUsd : 0;
  const displayedTotal = quote ? quote.totalUsd : fallbackSubtotal;

  const monthlyLabel = locale === 'ru' ? 'Месячный' : plans.monthly.label;
  const annualLabel = locale === 'ru' ? 'Годовой' : plans.annual.label;
  const cycleUnit = (cycle: 'month' | 'year') =>
    locale === 'ru' ? (cycle === 'month' ? 'мес' : 'год') : cycle;

  const handleApplyPromo = () => {
    const trimmed = promoInput.trim().toUpperCase();
    setPromoError(null);
    setPromoNotice(null);
    if (!trimmed) {
      setAppliedPromo(null);
      return;
    }
    setAppliedPromo(trimmed);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedEmail = userEmail.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setSubmitError(copy.invalidEmail);
      return;
    }

    setSubmitError(null);
    setIsSubmitting(true);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 8000);

    try {
      const response = await fetch('/api/pro/subscribe', {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          planId: selectedPlan,
          quantity,
          promoCode: appliedPromo ?? '',
          email: trimmedEmail,
        }),
      });

      const data = await response.json().catch(() => null);
      if (!response.ok || !data?.ok || !data?.order) {
        setSubmitError(
          data?.error ||
            (locale === 'ru'
              ? 'Не удалось отправить заявку. Попробуйте позже.'
              : 'Unable to submit request right now. Please try again.')
        );
        return;
      }

      const order = data.order as ServerOrderReceipt;
      setConfirmedOrder(order);

      // Verify owner-scoped receipt lookup with signed HttpOnly session cookie
      const verifyRes = await fetch(`/api/pro/orders/${encodeURIComponent(order.id)}`).catch(
        () => null
      );
      setReceiptVerified(Boolean(verifyRes && verifyRes.ok));
    } catch (err: unknown) {
      const isTimeout = err instanceof DOMException && err.name === 'AbortError';
      setSubmitError(
        isTimeout
          ? locale === 'ru'
            ? 'Таймаут запроса. Попробуйте снова.'
            : 'Request timed out. Please try again.'
          : locale === 'ru'
            ? 'Не удалось отправить заявку. Попробуйте снова.'
            : 'Unable to submit request right now. Please try again.'
      );
    } finally {
      window.clearTimeout(timeoutId);
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pro-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-2xl border-2 border-slate-900 bg-white shadow-[6px_6px_0px_0px_rgba(15,23,42,1)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b-2 border-slate-900 bg-[#4F46E5] px-6 py-4 text-white">
          <div>
            <h2 id="pro-modal-title" className="text-lg font-extrabold tracking-tight">
              {copy.title}
            </h2>
            <p className="text-xs font-medium text-indigo-100">
              {copy.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={locale === 'ru' ? 'Закрыть окно Pro' : 'Close Pro modal'}
            className="tactile-btn rounded-xl border-2 border-slate-900 bg-white p-1.5 text-slate-900 hover:bg-slate-100"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 space-y-4 bg-white">
          {/* Plan Selector: Monthly vs Annual */}
          <div
            role="group"
            aria-label={locale === 'ru' ? 'Выбор тарифа Pro' : 'Choose Pro billing plan'}
            className="grid grid-cols-1 gap-3 sm:grid-cols-2"
          >
            <button
              type="button"
              disabled={Boolean(confirmedOrder)}
              onClick={() => setSelectedPlan('monthly')}
              aria-pressed={selectedPlan === 'monthly'}
              className={`flex flex-col items-start justify-between rounded-2xl border-2 border-slate-900 p-4 text-left transition-all disabled:opacity-70 ${
                selectedPlan === 'monthly'
                  ? 'bg-indigo-50 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)]'
                  : 'bg-white hover:bg-slate-50'
              }`}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span className="text-sm font-extrabold text-slate-900">
                  {monthlyLabel}
                </span>
                <span
                  className={`h-4 w-4 rounded-full border-2 border-slate-900 ${
                    selectedPlan === 'monthly' ? 'bg-[#4F46E5]' : 'bg-white'
                  }`}
                />
              </div>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="font-mono text-2xl font-extrabold text-slate-900 tabular-nums">
                  ${plans.monthly.unitPriceUsd}
                </span>
                <span className="text-xs font-bold text-slate-600">{copy.perMonthSeat}</span>
              </div>
              <span className="mt-1 text-xs font-medium text-slate-600">
                {copy.monthlySummary}
              </span>
            </button>

            <button
              type="button"
              disabled={Boolean(confirmedOrder)}
              onClick={() => setSelectedPlan('annual')}
              aria-pressed={selectedPlan === 'annual'}
              className={`flex flex-col items-start justify-between rounded-2xl border-2 border-slate-900 p-4 text-left transition-all disabled:opacity-70 ${
                selectedPlan === 'annual'
                  ? 'bg-[#FACC15]/35 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)]'
                  : 'bg-white hover:bg-slate-50'
              }`}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-extrabold text-slate-900">
                    {annualLabel}
                  </span>
                  <span className="rounded-lg border-2 border-slate-900 bg-[#10B981] px-2 py-0.5 font-mono text-[10px] font-extrabold text-white whitespace-nowrap">
                    {copy.saveBadge}
                  </span>
                </div>
                <span
                  className={`h-4 w-4 rounded-full border-2 border-slate-900 shrink-0 ${
                    selectedPlan === 'annual' ? 'bg-[#4F46E5]' : 'bg-white'
                  }`}
                />
              </div>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="font-mono text-2xl font-extrabold text-slate-900 tabular-nums">
                  ${plans.annual.unitPriceUsd}
                </span>
                <span className="text-xs font-bold text-slate-600">{copy.perYearSeat}</span>
              </div>
              <span className="mt-1 text-xs font-medium text-slate-700">
                {copy.annualSummary}
              </span>
            </button>
          </div>

          {/* Seat Quantity & Promo Code Row */}
          {!confirmedOrder && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
              <div className="sm:col-span-5 rounded-2xl border-2 border-slate-900 bg-slate-50 p-3.5">
                <span className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-2">
                  {copy.seatsTitle(minSeats, maxSeats)}
                </span>
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    aria-label={locale === 'ru' ? 'Уменьшить места' : 'Decrease seats'}
                    disabled={quantity <= minSeats || isSubmitting}
                    onClick={() => setQuantity((q) => Math.max(minSeats, q - 1))}
                    className="tactile-btn flex h-10 w-10 items-center justify-center rounded-xl border-2 border-slate-900 bg-white text-slate-900 hover:bg-slate-100 disabled:opacity-40"
                  >
                    <Minus className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <span
                    data-testid="pro-seat-count"
                    className="font-mono text-lg font-extrabold text-slate-900 tabular-nums"
                  >
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label={locale === 'ru' ? 'Увеличить места' : 'Increase seats'}
                    disabled={quantity >= maxSeats || isSubmitting}
                    onClick={() => setQuantity((q) => Math.min(maxSeats, q + 1))}
                    className="tactile-btn flex h-10 w-10 items-center justify-center rounded-xl border-2 border-slate-900 bg-white text-slate-900 hover:bg-slate-100 disabled:opacity-40"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="sm:col-span-7 rounded-2xl border-2 border-slate-900 bg-slate-50 p-3.5">
                <label
                  htmlFor="pro-promo-input"
                  className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-2"
                >
                  {copy.promoLabel}
                </label>
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Tag
                      className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      id="pro-promo-input"
                      type="text"
                      maxLength={24}
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                      disabled={isSubmitting}
                      placeholder={copy.promoPlaceholder}
                      className="h-10 w-full rounded-xl border-2 border-slate-900 bg-white pl-8 pr-3 font-mono text-xs font-bold uppercase text-slate-900 placeholder:normal-case placeholder:font-sans placeholder:font-normal placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4F46E5]"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleApplyPromo}
                    disabled={isSubmitting || isQuoting}
                    className="tactile-btn h-10 rounded-xl border-2 border-slate-900 bg-white px-3.5 text-xs font-extrabold text-slate-900 hover:bg-slate-100 whitespace-nowrap disabled:opacity-50"
                  >
                    {copy.applyPromo}
                  </button>
                </div>
                {promoNotice && (
                  <p className="mt-1.5 text-[11px] font-bold text-emerald-700">
                    {promoNotice}
                  </p>
                )}
                {promoError && (
                  <p role="alert" className="mt-1.5 text-[11px] font-bold text-rose-700">
                    {promoError}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Pro Features List */}
          <div className="rounded-2xl border-2 border-slate-900 bg-slate-50 p-4">
            <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              {copy.includedTitle}
            </p>
            <ul className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {copy.features.map((feature) => (
                <li
                  key={feature}
                  className="flex items-center gap-2 text-xs font-bold text-slate-900"
                >
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 border-slate-900 bg-[#10B981] text-white">
                    <Check className="h-3 w-3" aria-hidden="true" />
                  </span>
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Server-Calculated Quote Summary */}
          {!confirmedOrder && (
            <div className="rounded-2xl border-2 border-slate-900 bg-white px-4 py-3 text-xs">
              <div className="flex items-center justify-between text-slate-600">
                <span>{copy.subtotal(quantity, activePlanInfo.unitPriceUsd)}</span>
                <span className="font-mono font-bold tabular-nums text-slate-900">
                  ${displayedSubtotal.toFixed(2)}
                </span>
              </div>
              {displayedDiscount > 0 && (
                <div className="mt-1 flex items-center justify-between text-emerald-700 font-bold">
                  <span>{copy.promoDiscount(quote?.promoCode ?? '')}</span>
                  <span className="font-mono tabular-nums">
                    -${displayedDiscount.toFixed(2)}
                  </span>
                </div>
              )}
              <div className="mt-2 flex items-center justify-between border-t border-slate-200 pt-2">
                <span className="font-extrabold text-slate-900">
                  {copy.serverTotal}
                </span>
                <span
                  data-testid="pro-server-total"
                  className="font-mono text-base font-extrabold tabular-nums text-[#4F46E5]"
                >
                  ${displayedTotal.toFixed(2)}/{cycleUnit(activePlanInfo.billingCycle)}
                </span>
              </div>
            </div>
          )}

          {/* Early Access Email Form or Confirmed Order Receipt */}
          {confirmedOrder ? (
            <div
              role="status"
              data-testid="pro-invite-success"
              className="rounded-2xl border-2 border-slate-900 bg-emerald-100 p-4 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]"
            >
              <div className="flex items-start gap-3">
                <CheckCircle2
                  className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700"
                  aria-hidden="true"
                />
                <div className="space-y-1.5 text-xs">
                  <p className="text-sm font-extrabold text-slate-900">
                    {copy.confirmedTitle(confirmedOrder.email)}
                  </p>
                  <p className="font-medium text-emerald-950">
                    {locale === 'ru' ? 'Заказ ' : 'Order '}
                    <span className="font-mono font-bold">{confirmedOrder.id}</span> ·{' '}
                    {confirmedOrder.planId === 'monthly' ? monthlyLabel : annualLabel} (
                    {confirmedOrder.quantity}{' '}
                    {locale === 'ru'
                      ? confirmedOrder.quantity === 1
                        ? 'место'
                        : confirmedOrder.quantity < 5
                          ? 'места'
                          : 'мест'
                      : confirmedOrder.quantity === 1
                        ? 'seat'
                        : 'seats'}
                    ) ·{' '}
                    <span className="font-mono font-bold tabular-nums">
                      ${confirmedOrder.totalUsd.toFixed(2)}/{cycleUnit(confirmedOrder.billingCycle)}
                    </span>
                    {confirmedOrder.promoCode
                      ? ` · ${confirmedOrder.promoCode} (-${confirmedOrder.discountPercent}%)`
                      : ''}
                  </p>
                  {receiptVerified && (
                    <p className="inline-flex items-center gap-1.5 font-bold text-emerald-900">
                      <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{copy.ownerVerified}</span>
                    </p>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-3">
              <div>
                <label
                  htmlFor="pro-early-access-email"
                  className="block text-xs font-bold text-slate-800 mb-1.5"
                >
                  {copy.workEmail}
                </label>
                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <input
                    id="pro-early-access-email"
                    type="email"
                    required
                    maxLength={254}
                    autoComplete="email"
                    value={userEmail}
                    onChange={(e) => {
                      setUserEmail(e.target.value);
                      if (submitError) setSubmitError(null);
                    }}
                    disabled={isSubmitting}
                    placeholder={copy.emailPlaceholder}
                    className="flex-1 rounded-xl border-2 border-slate-900 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4F46E5] disabled:bg-slate-100"
                  />
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="tactile-btn inline-flex items-center justify-center gap-2 rounded-xl border-2 border-slate-900 bg-[#FACC15] px-5 py-2.5 text-xs font-extrabold text-slate-900 hover:bg-yellow-300 whitespace-nowrap disabled:opacity-60"
                  >
                    {isSubmitting && (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    )}
                    <span>{copy.submitBtn}</span>
                  </button>
                </div>
                <p className="mt-1.5 text-[11px] font-medium text-slate-500">
                  {copy.privacyNote}
                </p>
              </div>

              {submitError && (
                <p
                  role="alert"
                  className="rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-900"
                >
                  {submitError}
                </p>
              )}
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
