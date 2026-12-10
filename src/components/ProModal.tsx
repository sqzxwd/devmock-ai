import { useEffect, useState } from 'react';
import { Check, CheckCircle2, Loader2, X } from 'lucide-react';

type ProPlanId = 'monthly' | 'annual';

interface ProModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PRO_FEATURES = [
  'Unlimited AI Mock Interviews',
  'Real-time Voice Mode',
  'Custom Job Description Upload',
  'Detailed PDF Report',
];

const WEB3FORMS_ACCESS_KEY = '3504806b-2ffd-49f1-a41e-cd71077e4ac1';

export function ProModal({ isOpen, onClose }: ProModalProps) {
  const [selectedPlan, setSelectedPlan] = useState<ProPlanId>('annual');
  const [userEmail, setUserEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmedEmail, setConfirmedEmail] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedEmail = userEmail.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setSubmitError('Please enter a valid work email address.');
      return;
    }

    setSubmitError(null);
    setIsSubmitting(true);

    const planValue =
      selectedPlan === 'annual' ? 'Annual ($96/yr)' : 'Monthly ($12/mo)';

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: WEB3FORMS_ACCESS_KEY,
          project: 'DevMock AI',
          email: trimmedEmail,
          plan: planValue,
        }),
      });

      const data = await response.json().catch(() => null);
      if (!response.ok || (data && data.success === false)) {
        throw new Error(
          data?.message || 'Unable to submit request right now. Please try again.'
        );
      }

      setConfirmedEmail(trimmedEmail);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'Network error while submitting. Please try again.';
      setSubmitError(message);
    } finally {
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
        className="w-full max-w-xl overflow-hidden rounded-2xl border-2 border-slate-900 bg-white shadow-[6px_6px_0px_0px_rgba(15,23,42,1)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b-2 border-slate-900 bg-[#4F46E5] px-6 py-4 text-white">
          <div>
            <h2 id="pro-modal-title" className="text-lg font-extrabold tracking-tight">
              Upgrade to DevMock AI Pro ✨
            </h2>
            <p className="text-xs font-medium text-indigo-100">
              Lock in 14 days of unrestricted Staff-level interview prep.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Pro modal"
            className="tactile-btn rounded-xl border-2 border-slate-900 bg-white p-1.5 text-slate-900 hover:bg-slate-100"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 space-y-5 bg-white">
          {/* Plan Selector: Monthly vs Annual */}
          <div
            role="group"
            aria-label="Choose Pro billing plan"
            className="grid grid-cols-1 gap-3 sm:grid-cols-2"
          >
            <button
              type="button"
              onClick={() => setSelectedPlan('monthly')}
              aria-pressed={selectedPlan === 'monthly'}
              className={`flex flex-col items-start justify-between rounded-2xl border-2 border-slate-900 p-4 text-left transition-all ${
                selectedPlan === 'monthly'
                  ? 'bg-indigo-50 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)]'
                  : 'bg-white hover:bg-slate-50'
              }`}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span className="text-sm font-extrabold text-slate-900">
                  Monthly
                </span>
                <span
                  className={`h-4 w-4 rounded-full border-2 border-slate-900 ${
                    selectedPlan === 'monthly' ? 'bg-[#4F46E5]' : 'bg-white'
                  }`}
                />
              </div>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="font-mono text-2xl font-extrabold text-slate-900 tabular-nums">
                  $12
                </span>
                <span className="text-xs font-bold text-slate-600">/mo</span>
              </div>
              <span className="mt-1 text-xs font-medium text-slate-600">
                Flexible month-to-month access
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedPlan('annual')}
              aria-pressed={selectedPlan === 'annual'}
              className={`flex flex-col items-start justify-between rounded-2xl border-2 border-slate-900 p-4 text-left transition-all ${
                selectedPlan === 'annual'
                  ? 'bg-[#FACC15]/35 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)]'
                  : 'bg-white hover:bg-slate-50'
              }`}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-extrabold text-slate-900">
                    Annual
                  </span>
                  <span className="rounded-lg border-2 border-slate-900 bg-[#10B981] px-2 py-0.5 font-mono text-[10px] font-extrabold text-white whitespace-nowrap">
                    Save 33%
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
                  $96
                </span>
                <span className="text-xs font-bold text-slate-600">/yr</span>
              </div>
              <span className="mt-1 text-xs font-medium text-slate-700">
                Only $8/mo · Best for active job loops
              </span>
            </button>
          </div>

          {/* Pro Features List */}
          <div className="rounded-2xl border-2 border-slate-900 bg-slate-50 p-4">
            <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Included in Pro
            </p>
            <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {PRO_FEATURES.map((feature) => (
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

          {/* Early Access Email Form or Success Banner */}
          {confirmedEmail ? (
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
                <div className="space-y-1">
                  <p className="text-sm font-extrabold text-slate-900">
                    You&apos;re in! We sent your 14-day Pro invite to {confirmedEmail}
                  </p>
                  <p className="text-xs font-medium text-emerald-950">
                    Selected plan:{' '}
                    {selectedPlan === 'annual' ? 'Annual ($96/yr)' : 'Monthly ($12/mo)'}.
                  </p>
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
                  Work email
                </label>
                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <input
                    id="pro-early-access-email"
                    type="email"
                    required
                    value={userEmail}
                    onChange={(e) => {
                      setUserEmail(e.target.value);
                      if (submitError) setSubmitError(null);
                    }}
                    disabled={isSubmitting}
                    placeholder="Enter your email for early Pro access"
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
                    <span>Start 14-Day Free Trial</span>
                  </button>
                </div>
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
