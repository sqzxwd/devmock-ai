import { useEffect, useRef } from 'react';
import { Award, CheckCircle2, MessageSquare, RotateCcw } from 'lucide-react';
import { UI_COPY, VERDICT_LABELS } from '../data/i18n';
import type {
  AppLocale,
  ChatMessage,
  HireVerdict,
  PersonaConfig,
} from '../types/interview';

interface ChatFeedProps {
  messages: ChatMessage[];
  persona: PersonaConfig;
  locale: AppLocale;
  isThinking: boolean;
  isComplete: boolean;
  finalScore: number;
  finalVerdict: HireVerdict;
  onRestart: () => void;
}

export function ChatFeed({
  messages,
  persona,
  locale,
  isThinking,
  isComplete,
  finalScore,
  finalVerdict,
  onRestart,
}: ChatFeedProps) {
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const copy = UI_COPY[locale].chat;
  const verdictLabels = VERDICT_LABELS[locale];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, isThinking, isComplete]);

  return (
    <div
      aria-label={
        locale === 'ru' ? 'Лента собеседования' : 'Interview conversation feed'
      }
      className="flex-1 overflow-y-auto px-4 py-4 space-y-4 min-h-[280px] max-h-[500px]"
    >
      {messages.map((msg) => {
        const isInterviewer = msg.sender === 'interviewer';
        return (
          <div
            key={msg.id}
            className={`flex flex-col ${
              isInterviewer ? 'items-start' : 'items-end'
            }`}
          >
            <div className="mb-1.5 flex flex-wrap items-center gap-2 text-[11px] font-bold text-slate-500">
              {isInterviewer ? (
                <span className="inline-flex items-center gap-1.5 text-slate-900">
                  <span>{persona.name}</span>
                  <span
                    className={`rounded-md border border-slate-900 px-1.5 py-0.5 text-[10px] font-extrabold ${persona.badgeClass}`}
                  >
                    {persona.badge}
                  </span>
                </span>
              ) : (
                <span>{copy.youCandidate}</span>
              )}
              {msg.questionNumber && msg.totalQuestions && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-[#4F46E5]">
                    Q{msg.questionNumber}/{msg.totalQuestions}
                    {msg.topic ? ` · ${msg.topic}` : ''}
                  </span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{msg.timestamp}</span>
            </div>

            <div
              className={`max-w-[92%] rounded-2xl border-2 border-slate-900 px-4 py-3 text-sm leading-relaxed ${
                isInterviewer
                  ? 'bg-slate-50 text-slate-900 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]'
                  : 'bg-[#4F46E5] text-white shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]'
              }`}
            >
              <p className="whitespace-pre-wrap">{msg.text}</p>

              {msg.scoreSnapshot && (
                <div className="mt-2.5 flex flex-wrap items-center gap-2 border-t border-indigo-400/50 pt-2 text-xs">
                  <span className="inline-flex items-center gap-1 rounded-lg border border-slate-900 bg-[#FACC15] px-2 py-0.5 font-mono font-bold text-slate-900 tabular-nums">
                    {msg.scoreSnapshot.overall}/100 ·{' '}
                    {verdictLabels[msg.scoreSnapshot.verdict]}
                  </span>
                  {msg.scoreSnapshot.strengths[0] && (
                    <span className="inline-flex items-center gap-1 text-indigo-100">
                      <CheckCircle2
                        className="h-3.5 w-3.5 text-emerald-300 shrink-0"
                        aria-hidden="true"
                      />
                      <span className="line-clamp-1">{msg.scoreSnapshot.strengths[0]}</span>
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        );
      })}

      {isThinking && (
        <div className="flex flex-col items-start">
          <div className="mb-1 flex items-center gap-2 text-[11px] font-bold text-slate-500">
            <span>{persona.name}</span>
            <span aria-hidden="true">·</span>
            <span>{copy.analyzing}</span>
          </div>
          <div className="rounded-2xl border-2 border-slate-900 bg-indigo-50 px-4 py-3 text-sm font-semibold text-indigo-950 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-[#4F46E5]" aria-hidden="true" />
              <span>{copy.evaluatingDetail}</span>
            </div>
          </div>
        </div>
      )}

      {isComplete && (
        <div
          data-testid="final-verdict-card"
          className="rounded-2xl border-2 border-slate-900 bg-emerald-50 p-4 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-slate-900 bg-[#10B981] text-white">
                <Award className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-bold text-emerald-900">
                  {copy.finalVerdict}
                </p>
                <p className="text-lg font-extrabold text-slate-900 font-mono tabular-nums">
                  {finalScore} / 100 — {verdictLabels[finalVerdict]}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onRestart}
              className="tactile-btn inline-flex items-center gap-1.5 rounded-xl border-2 border-slate-900 bg-[#FACC15] px-4 py-2 text-xs font-extrabold text-slate-900 whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{copy.startNew}</span>
            </button>
          </div>
          <p className="mt-2.5 text-xs leading-relaxed text-slate-700">
            {copy.completeSummary}
          </p>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}
