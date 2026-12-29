import { Cpu, RotateCcw, Sparkles, UserCheck } from 'lucide-react';
import { UI_COPY } from '../data/i18n';
import type {
  AppLocale,
  EngineMode,
  InterviewerStatus,
  PersonaConfig,
  RoleConfig,
} from '../types/interview';

interface InterviewerCardProps {
  persona: PersonaConfig;
  role: RoleConfig;
  locale: AppLocale;
  status: InterviewerStatus;
  currentQuestionNumber: number;
  totalQuestions: number;
  isComplete: boolean;
  engineMode: EngineMode;
  geminiConfigured: boolean | null;
  onChangeEngineMode: (mode: EngineMode) => void;
  onRestart: () => void;
}

const WAVE_HEIGHTS = [38, 72, 54, 92, 65, 84, 46, 88, 60, 74, 42, 62];

export function InterviewerCard({
  persona,
  role,
  locale,
  status,
  currentQuestionNumber,
  totalQuestions,
  isComplete,
  engineMode,
  geminiConfigured,
  onChangeEngineMode,
  onRestart,
}: InterviewerCardProps) {
  const isAnimatingWave = status === 'listening' || status === 'thinking';
  const copy = UI_COPY[locale].card;

  const statusConfig: Record<
    InterviewerStatus,
    { label: string; badgeClass: string; barColor: string }
  > = {
    ready: {
      label: isComplete ? copy.complete : copy.ready,
      badgeClass: 'bg-emerald-100 text-emerald-900 border-slate-900',
      barColor: 'bg-[#10B981]',
    },
    listening: {
      label: copy.listening,
      badgeClass: 'bg-rose-100 text-rose-900 border-slate-900',
      barColor: 'bg-[#F43F5E]',
    },
    thinking: {
      label: copy.thinking,
      badgeClass: 'bg-indigo-100 text-indigo-900 border-slate-900',
      barColor: 'bg-[#4F46E5]',
    },
  };

  const activeStatus = statusConfig[status];

  return (
    <section
      aria-label={
        locale === 'ru'
          ? 'Профиль интервьюера и статус'
          : 'Interviewer profile and live status'
      }
      className={`tactile-card p-4 sm:p-5 transition-colors duration-200 ${persona.cardAccentClass}`}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3.5 min-w-0">
          <div
            className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border-2 border-slate-900 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] ${persona.accentBg}`}
          >
            <img
              src={persona.avatarUrl}
              alt={`${persona.name} — ${persona.badge}`}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
            <div className="pointer-events-none absolute inset-0 -z-10 flex items-center justify-center text-2xl font-bold text-slate-900">
              <UserCheck className="h-7 w-7" aria-hidden="true" />
            </div>
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-extrabold tracking-tight text-slate-900 truncate">
                {persona.name}
              </h2>
              <span
                className={`rounded-lg border-2 border-slate-900 px-2 py-0.5 text-[11px] font-extrabold shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] whitespace-nowrap ${persona.badgeClass}`}
              >
                {persona.badge}
              </span>
            </div>
            <p className="mt-1 text-xs font-bold text-slate-700">
              {persona.title}
            </p>
            <p className="mt-0.5 text-xs text-slate-600 line-clamp-2">
              {persona.tagline}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-700">
              <span className="font-mono tabular-nums text-slate-900">
                {role.shortLabel}
              </span>
              <span aria-hidden="true" className="text-slate-400">
                ·
              </span>
              <span className="font-mono tabular-nums text-[#4F46E5]">
                {isComplete
                  ? copy.completedOf(totalQuestions)
                  : copy.questionOf(currentQuestionNumber, totalQuestions)}
              </span>
            </div>
          </div>
        </div>

        {/* Status Indicator + Live Sound Wave */}
        <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end shrink-0">
          <div
            data-testid="interviewer-status"
            className={`inline-flex items-center gap-2 rounded-xl border-2 px-3 py-1 text-xs font-bold whitespace-nowrap ${activeStatus.badgeClass}`}
          >
            <span>{activeStatus.label}</span>
          </div>

          <div
            aria-label={
              locale === 'ru'
                ? 'Индикатор голосовой активности'
                : 'Live interviewer audio waveform'
            }
            className="flex h-8 items-center gap-1 rounded-xl border-2 border-slate-900 bg-slate-50 px-2.5"
          >
            {WAVE_HEIGHTS.map((height, idx) => (
              <span
                key={idx}
                className={`w-1 rounded-full transition-colors ${activeStatus.barColor} ${
                  isAnimatingWave ? 'wave-bar' : ''
                }`}
                style={{
                  height: isAnimatingWave ? `${height}%` : `${Math.round(height * 0.38)}%`,
                  animationDelay: isAnimatingWave ? `${idx * 75}ms` : undefined,
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Mode Switcher & Restart Strip */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3">
        <div
          role="group"
          aria-label={
            locale === 'ru' ? 'Режим оценки ответов' : 'Evaluation engine mode'
          }
          className="inline-flex items-center rounded-xl border-2 border-slate-900 bg-slate-100 p-0.5"
        >
          <button
            type="button"
            onClick={() => onChangeEngineMode('smart-sim')}
            aria-pressed={engineMode === 'smart-sim'}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold transition-colors whitespace-nowrap ${
              engineMode === 'smart-sim'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Cpu className="h-3.5 w-3.5 text-[#10B981]" aria-hidden="true" />
            <span>{copy.smartSim}</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeEngineMode('gemini-live')}
            aria-pressed={engineMode === 'gemini-live'}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold transition-colors whitespace-nowrap ${
              engineMode === 'gemini-live'
                ? 'bg-[#4F46E5] text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{copy.geminiLive}</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          {engineMode === 'gemini-live' && geminiConfigured === false && (
            <span className="text-[11px] font-semibold text-rose-600">
              {copy.missingKey}
            </span>
          )}
          <button
            type="button"
            onClick={onRestart}
            className="inline-flex items-center gap-1.5 rounded-xl border-2 border-slate-900 bg-white px-3 py-1 text-xs font-bold text-slate-900 hover:bg-slate-100 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{copy.restart}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
