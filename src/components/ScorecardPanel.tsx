import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { UI_COPY, VERDICT_LABELS } from '../data/i18n';
import type {
  AppLocale,
  HireVerdict,
  InterviewQuestion,
  ScoreBreakdown,
  TurnRecord,
} from '../types/interview';

interface ScorecardPanelProps {
  locale: AppLocale;
  hasEvaluations: boolean;
  overallScore: number;
  verdict: HireVerdict;
  breakdown: ScoreBreakdown;
  evaluatedCount: number;
  totalQuestions: number;
  latestTurn: TurnRecord | null;
  currentQuestion: InterviewQuestion;
  currentQuestionNumber: number;
  isComplete: boolean;
  showSeniorAnswer: boolean;
  onToggleSeniorAnswer: () => void;
}

const METRIC_META: Array<{
  key: keyof ScoreBreakdown;
  barClass: string;
}> = [
  { key: 'technicalDepth', barClass: 'bg-[#4F46E5]' },
  { key: 'communication', barClass: 'bg-[#10B981]' },
  { key: 'problemSolving', barClass: 'bg-[#FACC15]' },
  { key: 'confidence', barClass: 'bg-sky-500' },
];

function getScoreHeroStyle(verdict: HireVerdict, hasEvaluations: boolean) {
  if (!hasEvaluations) {
    return {
      container: 'bg-indigo-50 text-slate-900',
      badge: 'bg-[#FACC15] text-slate-900',
    };
  }
  switch (verdict) {
    case 'Strong Hire':
      return {
        container: 'bg-[#10B981] text-white',
        badge: 'bg-[#FACC15] text-slate-900',
      };
    case 'Hire':
      return {
        container: 'bg-[#4F46E5] text-white',
        badge: 'bg-[#FACC15] text-slate-900',
      };
    case 'Lean Hire':
      return {
        container: 'bg-[#FACC15] text-slate-900',
        badge: 'bg-white text-slate-900',
      };
    case 'Needs Work':
      return {
        container: 'bg-[#F43F5E] text-white',
        badge: 'bg-white text-slate-900',
      };
  }
}

export function ScorecardPanel({
  locale,
  hasEvaluations,
  overallScore,
  verdict,
  breakdown,
  evaluatedCount,
  totalQuestions,
  latestTurn,
  currentQuestion,
  currentQuestionNumber,
  isComplete,
  showSeniorAnswer,
  onToggleSeniorAnswer,
}: ScorecardPanelProps) {
  const [seniorTab, setSeniorTab] = useState<'current' | 'last-turn'>('current');
  const copy = UI_COPY[locale].scorecard;
  const verdictLabels = VERDICT_LABELS[locale];

  useEffect(() => {
    if (isComplete && latestTurn) {
      setSeniorTab('last-turn');
    } else {
      setSeniorTab('current');
    }
  }, [currentQuestion.id, isComplete, latestTurn]);

  const heroStyle = getScoreHeroStyle(verdict, hasEvaluations);
  const latestEvaluation = latestTurn?.evaluation ?? null;

  const showingLastTurn = seniorTab === 'last-turn' && latestTurn !== null;
  const displayTopic = showingLastTurn
    ? `Q${evaluatedCount}: ${latestTurn.topic}`
    : `Q${currentQuestionNumber}: ${currentQuestion.topic}`;
  const seniorAnswerText = showingLastTurn
    ? latestTurn.evaluation.seniorAnswer
    : currentQuestion.seniorAnswer;
  const seniorCode = showingLastTurn
    ? latestTurn.evaluation.seniorCode
    : currentQuestion.seniorCode;
  const seniorTakeaways = showingLastTurn
    ? latestTurn.evaluation.seniorTakeaways
    : currentQuestion.seniorTakeaways;

  return (
    <aside
      aria-label={
        locale === 'ru'
          ? 'Панель оценки и обратной связи'
          : 'Live scorecard and feedback'
      }
      className="flex flex-col gap-5"
    >
      {/* Overall Score & 4-Axis Breakdown Card */}
      <section className="tactile-card overflow-hidden">
        <div className={`border-b-2 border-slate-900 p-5 ${heroStyle.container}`}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider opacity-90">
                {copy.title}
              </p>
              <div className="mt-1.5 flex items-baseline gap-2">
                <span
                  data-testid="overall-score-value"
                  className="font-mono text-4xl font-extrabold tracking-tight tabular-nums"
                >
                  {hasEvaluations ? overallScore : '—'}
                </span>
                <span className="font-mono text-lg font-bold opacity-85">
                  / 100
                </span>
              </div>
            </div>

            <div className="flex flex-col items-end gap-1.5">
              <span
                data-testid="overall-verdict-badge"
                className={`rounded-xl border-2 border-slate-900 px-3 py-1 text-xs font-extrabold shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] whitespace-nowrap ${heroStyle.badge}`}
              >
                {hasEvaluations ? verdictLabels[verdict] : copy.awaiting}
              </span>
              <span className="font-mono text-xs font-bold opacity-90 tabular-nums">
                {copy.answered(evaluatedCount, totalQuestions)}
              </span>
            </div>
          </div>
        </div>

        {/* 4 Progress Bars */}
        <div className="p-5 space-y-3.5 bg-white">
          {METRIC_META.map((metric) => {
            const val = hasEvaluations ? breakdown[metric.key] : 0;
            const axisLabel = copy.axes[metric.key];
            return (
              <div key={metric.key}>
                <div className="mb-1.5 flex items-center justify-between text-xs font-bold text-slate-800">
                  <span>{axisLabel}</span>
                  <span className="font-mono tabular-nums text-slate-900">
                    {hasEvaluations ? `${val}%` : '--'}
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-label={axisLabel}
                  aria-valuenow={val}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="h-3.5 w-full overflow-hidden rounded-full border-2 border-slate-900 bg-slate-100"
                >
                  <div
                    className={`h-full transition-all duration-300 ${metric.barClass}`}
                    style={{ width: `${val}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Red Flags & Missed Points + Strengths */}
      <section
        aria-label={
          locale === 'ru'
            ? 'Красные флаги и упущенные детали'
            : 'Red flags and missed points'
        }
        className="rounded-2xl border-2 border-slate-900 bg-rose-50 p-5 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)]"
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-extrabold text-slate-900">
            {copy.redFlagsTitle}
          </h3>
          {latestEvaluation && (
            <span className="font-mono text-xs font-bold text-rose-700 tabular-nums">
              {copy.flaggedCount(latestEvaluation.redFlags.length)}
            </span>
          )}
        </div>

        {latestEvaluation ? (
          <>
            {latestEvaluation.redFlags.length > 0 ? (
              <ul className="mt-3 space-y-2">
                {latestEvaluation.redFlags.map((flag, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 rounded-xl border border-rose-300 bg-white/90 px-3 py-2 text-xs leading-relaxed text-slate-800"
                  >
                    <AlertTriangle
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F43F5E]"
                      aria-hidden="true"
                    />
                    <span>{flag}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-900">
                {copy.zeroRedFlags}
              </p>
            )}

            {/* Answer Strengths */}
            <div className="mt-4 border-t border-rose-200 pt-3.5">
              <h4 className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-900">
                <CheckCircle2 className="h-4 w-4 text-[#10B981]" aria-hidden="true" />
                <span>{copy.strongSignals}</span>
              </h4>
              <ul className="mt-2 space-y-1.5">
                {latestEvaluation.strengths.map((str, idx) => (
                  <li
                    key={idx}
                    className="rounded-xl border border-emerald-300 bg-emerald-50/90 px-3 py-2 text-xs leading-relaxed text-emerald-950"
                  >
                    {str}
                  </li>
                ))}
              </ul>
            </div>
          </>
        ) : (
          <p className="mt-2.5 text-xs leading-relaxed text-slate-700">
            {copy.emptyHint}
          </p>
        )}
      </section>

      {/* Reveal Senior Answer */}
      <section className="tactile-card p-5">
        <button
          type="button"
          onClick={onToggleSeniorAnswer}
          aria-expanded={showSeniorAnswer}
          className="tactile-btn flex w-full items-center justify-between gap-2 rounded-xl border-2 border-slate-900 bg-[#FACC15] px-4 py-3 text-sm font-extrabold text-slate-900 hover:bg-yellow-300"
        >
          <span>{copy.revealSenior}</span>
          {showSeniorAnswer ? (
            <ChevronUp className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
        </button>

        {showSeniorAnswer && (
          <div
            data-testid="senior-answer-content"
            className="mt-4 space-y-3 border-t border-slate-200 pt-4 text-xs leading-relaxed text-slate-800"
          >
            {latestTurn && !isComplete && (
              <div
                role="group"
                aria-label={
                  locale === 'ru'
                    ? 'Выбор вопроса для эталона'
                    : 'Choose question reference'
                }
                className="inline-flex items-center gap-1 rounded-xl border-2 border-slate-900 bg-slate-100 p-0.5"
              >
                <button
                  type="button"
                  onClick={() => setSeniorTab('current')}
                  aria-pressed={seniorTab === 'current'}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors ${
                    seniorTab === 'current'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {copy.currentTab(currentQuestionNumber)}
                </button>
                <button
                  type="button"
                  onClick={() => setSeniorTab('last-turn')}
                  aria-pressed={seniorTab === 'last-turn'}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors ${
                    seniorTab === 'last-turn'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {copy.lastTurnTab(evaluatedCount)}
                </button>
              </div>
            )}

            <div className="flex items-start justify-between gap-3">
              <span className="font-bold text-[#4F46E5]">
                {copy.benchmark} · {displayTopic}
              </span>
              <span className="font-mono text-[11px] font-bold text-slate-500 whitespace-nowrap shrink-0">
                {copy.seniorBar}
              </span>
            </div>

            <p className="text-[13px] leading-relaxed text-slate-800">
              {seniorAnswerText}
            </p>

            {seniorCode && (
              <pre className="overflow-x-auto rounded-xl border-2 border-slate-900 bg-slate-900 p-3 font-mono text-[11px] leading-relaxed text-emerald-300">
                <code>{seniorCode}</code>
              </pre>
            )}

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <p className="font-bold text-slate-900 mb-1.5">
                {copy.takeawaysTitle}
              </p>
              <ul className="list-disc pl-4 space-y-1 text-slate-700">
                {seniorTakeaways.map((tip, idx) => (
                  <li key={idx}>{tip}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </section>
    </aside>
  );
}
