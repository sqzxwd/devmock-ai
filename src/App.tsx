import { useEffect, useMemo, useState } from 'react';
import { HeaderBar } from './components/HeaderBar';
import { InterviewerCard } from './components/InterviewerCard';
import { ChatFeed } from './components/ChatFeed';
import { AnswerComposer } from './components/AnswerComposer';
import { ScorecardPanel } from './components/ScorecardPanel';
import { ProModal } from './components/ProModal';
import { PERSONAS, QUESTION_BANK, ROLES } from './data/interviewBank';
import { computeSessionAggregate, evaluateAnswer } from './engine/evaluator';
import type {
  ChatMessage,
  EngineMode,
  EvaluationResult,
  InterviewerStatus,
  PersonaId,
  RoleId,
  TurnRecord,
} from './types/interview';

function formatTime(): string {
  return new Date().toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function buildInitialMessages(roleId: RoleId, personaId: PersonaId): ChatMessage[] {
  const role = ROLES.find((r) => r.id === roleId) ?? ROLES[0];
  const persona = PERSONAS.find((p) => p.id === personaId) ?? PERSONAS[0];
  const firstQuestion = QUESTION_BANK[roleId][0];
  const now = formatTime();

  return [
    {
      id: `greet-${roleId}-${personaId}`,
      sender: 'interviewer',
      text: persona.openingGreeting(role.label),
      timestamp: now,
    },
    {
      id: `q-${firstQuestion.id}-${personaId}`,
      sender: 'interviewer',
      text: firstQuestion.personaPrompts[personaId],
      topic: firstQuestion.topic,
      questionNumber: 1,
      totalQuestions: QUESTION_BANK[roleId].length,
      timestamp: now,
    },
  ];
}

export default function App() {
  const [selectedRole, setSelectedRole] = useState<RoleId>('frontend-react');
  const [selectedPersona, setSelectedPersona] = useState<PersonaId>('chill-cto');
  const [engineMode, setEngineMode] = useState<EngineMode>('smart-sim');
  const [geminiConfigured, setGeminiConfigured] = useState<boolean | null>(null);

  const [questionIndex, setQuestionIndex] = useState(0);
  const [turns, setTurns] = useState<TurnRecord[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    buildInitialMessages('frontend-react', 'chill-cto')
  );
  const [draftAnswer, setDraftAnswer] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const [showSeniorAnswer, setShowSeniorAnswer] = useState(false);
  const [isStarred, setIsStarred] = useState(false);
  const [starCount, setStarCount] = useState(4812);
  const [isProModalOpen, setIsProModalOpen] = useState(false);

  useEffect(() => {
    fetch('/api/health')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && typeof data.geminiConfigured === 'boolean') {
          setGeminiConfigured(data.geminiConfigured);
        }
      })
      .catch(() => {
        // Health check optional when static
      });
  }, []);

  const currentRole = useMemo(
    () => ROLES.find((r) => r.id === selectedRole) ?? ROLES[0],
    [selectedRole]
  );
  const currentPersona = useMemo(
    () => PERSONAS.find((p) => p.id === selectedPersona) ?? PERSONAS[0],
    [selectedPersona]
  );

  const questions = QUESTION_BANK[selectedRole];
  const isComplete = turns.length >= questions.length;
  const activeQuestion =
    questions[Math.min(questionIndex, questions.length - 1)];

  const aggregate = useMemo(() => computeSessionAggregate(turns), [turns]);

  const status: InterviewerStatus = isThinking
    ? 'thinking'
    : isListening
      ? 'listening'
      : 'ready';

  const resetSession = (nextRole: RoleId, nextPersona: PersonaId) => {
    setSelectedRole(nextRole);
    setSelectedPersona(nextPersona);
    setQuestionIndex(0);
    setTurns([]);
    setMessages(buildInitialMessages(nextRole, nextPersona));
    setDraftAnswer('');
    setShowSeniorAnswer(false);
    setApiError(null);
    setIsThinking(false);
  };

  const handleToggleStar = () => {
    setIsStarred((prev) => {
      const next = !prev;
      setStarCount((c) => (next ? c + 1 : c - 1));
      return next;
    });
  };

  const handleInsertSample = () => {
    if (isComplete || isThinking) return;
    setDraftAnswer(activeQuestion.sampleStrongAnswer);
  };

  const handleSubmitAnswer = async () => {
    const trimmed = draftAnswer.trim();
    if (!trimmed || isThinking || isComplete) return;

    setApiError(null);
    const currentQ = questions[questionIndex];
    const nextIdx = questionIndex + 1;
    const hasNext = nextIdx < questions.length;
    const nextQ = hasNext ? questions[nextIdx] : null;
    const timestamp = formatTime();

    // Append candidate message immediately
    const candidateMsg: ChatMessage = {
      id: `cand-${currentQ.id}-${Date.now()}`,
      sender: 'candidate',
      text: trimmed,
      timestamp,
    };

    setMessages((prev) => [...prev, candidateMsg]);
    setDraftAnswer('');
    setShowSeniorAnswer(false);
    setIsThinking(true);

    try {
      let evalResult: EvaluationResult;

      if (engineMode === 'gemini-live') {
        const res = await fetch('/api/interview/evaluate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            roleId: selectedRole,
            personaId: selectedPersona,
            topic: currentQ.topic,
            questionPrompt: currentQ.personaPrompts[selectedPersona],
            answerText: trimmed,
            nextQuestionPrompt: nextQ ? nextQ.personaPrompts[selectedPersona] : null,
          }),
        });

        const payload = await res.json();
        if (!res.ok) {
          throw new Error(payload?.error || 'Live Gemini evaluation failed.');
        }

        evalResult = {
          overall: Number(payload.overall) || 70,
          verdict: payload.verdict || 'Hire',
          breakdown: payload.breakdown,
          strengths: Array.isArray(payload.strengths) ? payload.strengths : [],
          redFlags: Array.isArray(payload.redFlags) ? payload.redFlags : [],
          interviewerReply:
            payload.interviewerReply || 'Good perspective—let us keep moving.',
          seniorAnswer: payload.seniorAnswer || currentQ.seniorAnswer,
          seniorCode: currentQ.seniorCode,
          seniorTakeaways: Array.isArray(payload.seniorTakeaways)
            ? payload.seniorTakeaways
            : currentQ.seniorTakeaways,
          source: 'gemini-live',
        };
      } else {
        // Brief realistic thinking pause in Smart Sim for natural conversational pacing
        await new Promise((resolve) => setTimeout(resolve, 260));
        evalResult = evaluateAnswer({
          roleId: selectedRole,
          personaId: selectedPersona,
          question: currentQ,
          answerText: trimmed,
        });
      }

      const newTurn: TurnRecord = {
        questionId: currentQ.id,
        topic: currentQ.topic,
        questionPrompt: currentQ.personaPrompts[selectedPersona],
        answerText: trimmed,
        evaluation: evalResult,
      };

      setTurns((prev) => [...prev, newTurn]);
      setMessages((prev) => {
        // Attach scoreSnapshot to the candidate bubble we just added
        const updated = prev.map((m) =>
          m.id === candidateMsg.id
            ? {
                ...m,
                scoreSnapshot: {
                  overall: evalResult.overall,
                  verdict: evalResult.verdict,
                  strengths: evalResult.strengths,
                  redFlags: evalResult.redFlags,
                },
              }
            : m
        );

        const replyMsgs: ChatMessage[] = [
          {
            id: `reply-${currentQ.id}-${Date.now()}`,
            sender: 'interviewer',
            text: evalResult.interviewerReply,
            timestamp: formatTime(),
          },
        ];

        if (nextQ) {
          replyMsgs.push({
            id: `q-${nextQ.id}-${Date.now() + 1}`,
            sender: 'interviewer',
            text: nextQ.personaPrompts[selectedPersona],
            topic: nextQ.topic,
            questionNumber: nextIdx + 1,
            totalQuestions: questions.length,
            timestamp: formatTime(),
          });
        }

        return [...updated, ...replyMsgs];
      });

      if (hasNext) {
        setQuestionIndex(nextIdx);
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Unable to evaluate response right now.';
      setApiError(msg);
      // Restore candidate answer back to input on API failure so work isn't lost
      setMessages((prev) => prev.filter((m) => m.id !== candidateMsg.id));
      setDraftAnswer(trimmed);
    } finally {
      setIsThinking(false);
    }
  };

  return (
    <div className="min-h-screen daylight-mesh flex flex-col">
      <HeaderBar
        selectedRole={selectedRole}
        onSelectRole={(role) => resetSession(role, selectedPersona)}
        selectedPersona={selectedPersona}
        onSelectPersona={(persona) => resetSession(selectedRole, persona)}
        isStarred={isStarred}
        starCount={starCount}
        onToggleStar={handleToggleStar}
        onOpenPro={() => setIsProModalOpen(true)}
      />

      <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 sm:px-6">
        {apiError && (
          <div
            role="alert"
            className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-slate-900 bg-rose-100 px-4 py-3 text-xs font-bold text-rose-950 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]"
          >
            <span>{apiError}</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setEngineMode('smart-sim');
                  setApiError(null);
                }}
                className="rounded-lg border-2 border-slate-900 bg-white px-3 py-1 text-xs font-bold text-slate-900 hover:bg-slate-50"
              >
                Switch to Smart Sim
              </button>
              <button
                type="button"
                onClick={() => setApiError(null)}
                className="rounded-lg border-2 border-slate-900 bg-rose-200 px-2.5 py-1 text-xs font-bold text-slate-900"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          {/* Left Column: Interviewer Card + Live Chat + Voice/Text Input */}
          <div className="lg:col-span-7 flex flex-col gap-5">
            <InterviewerCard
              persona={currentPersona}
              role={currentRole}
              status={status}
              currentQuestionNumber={
                isComplete ? questions.length : questionIndex + 1
              }
              totalQuestions={questions.length}
              isComplete={isComplete}
              engineMode={engineMode}
              geminiConfigured={geminiConfigured}
              onChangeEngineMode={(mode) => {
                setEngineMode(mode);
                setApiError(null);
              }}
              onRestart={() => resetSession(selectedRole, selectedPersona)}
            />

            <section
              aria-label="Live technical interview chat"
              className="tactile-card flex flex-col overflow-hidden"
            >
              <ChatFeed
                messages={messages}
                persona={currentPersona}
                isThinking={isThinking}
                isComplete={isComplete}
                finalScore={aggregate.overall}
                finalVerdict={aggregate.verdict}
                onRestart={() => resetSession(selectedRole, selectedPersona)}
              />

              <AnswerComposer
                value={draftAnswer}
                onChange={setDraftAnswer}
                onSubmit={handleSubmitAnswer}
                onInsertSample={handleInsertSample}
                onListeningChange={setIsListening}
                disabled={isThinking}
                isComplete={isComplete}
              />
            </section>
          </div>

          {/* Right Column: Live Scorecard & Red Flags & Senior Answer */}
          <div className="lg:col-span-5">
            <ScorecardPanel
              hasEvaluations={turns.length > 0}
              overallScore={aggregate.overall}
              verdict={aggregate.verdict}
              breakdown={aggregate.breakdown}
              evaluatedCount={turns.length}
              totalQuestions={questions.length}
              latestTurn={turns.length > 0 ? turns[turns.length - 1] : null}
              currentQuestion={activeQuestion}
              currentQuestionNumber={
                isComplete ? questions.length : questionIndex + 1
              }
              isComplete={isComplete}
              showSeniorAnswer={showSeniorAnswer}
              onToggleSeniorAnswer={() => setShowSeniorAnswer((prev) => !prev)}
            />
          </div>
        </div>
      </main>

      <ProModal
        isOpen={isProModalOpen}
        onClose={() => setIsProModalOpen(false)}
      />
    </div>
  );
}
