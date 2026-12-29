import type { HireVerdict, ScoreBreakdown } from '../types/interview';

export const MAX_ANSWER_LENGTH = 4000;
export const MAX_TOPIC_LENGTH = 200;
export const MAX_QUESTION_PROMPT_LENGTH = 1000;

export const VALID_VERDICTS: ReadonlySet<HireVerdict> = new Set([
  'Strong Hire',
  'Hire',
  'Lean Hire',
  'Needs Work',
]);

export interface SanitizedEvaluationPayload {
  overall: number;
  verdict: HireVerdict;
  breakdown: ScoreBreakdown;
  strengths: string[];
  redFlags: string[];
  interviewerReply: string;
  seniorAnswer: string;
  seniorTakeaways: string[];
}

export function sanitizePromptSegment(text: string, maxLength: number): string {
  return text
    .replace(/<\/?(?:candidate_answer|interview_question|system_instruction)>/gi, '')
    .replace(/"""/g, '"')
    .trim()
    .slice(0, maxLength);
}

export function isAllowedOrigin(
  origin: string | undefined,
  expectedHost: string | undefined
): boolean {
  if (!origin) return true;
  if (!expectedHost) return false;
  try {
    const parsed = new URL(origin);
    const primaryHost = expectedHost.split(',')[0].trim().toLowerCase();
    return (
      parsed.host.toLowerCase() === primaryHost &&
      (parsed.protocol === 'http:' || parsed.protocol === 'https:')
    );
  } catch {
    return false;
  }
}

export function createSlidingWindowRateLimiter(windowMs: number, maxRequests: number) {
  const hitsByKey = new Map<string, number[]>();

  return function allowRequest(key: string, now = Date.now()): boolean {
    const normalizedKey = key || 'local';
    const recent = (hitsByKey.get(normalizedKey) ?? []).filter(
      (timestamp) => now - timestamp < windowMs
    );

    if (recent.length >= maxRequests) {
      hitsByKey.set(normalizedKey, recent);
      return false;
    }

    recent.push(now);
    hitsByKey.set(normalizedKey, recent);

    // Opportunistic cleanup so stale IPs do not accumulate unboundedly
    if (hitsByKey.size > 1000) {
      for (const [k, timestamps] of hitsByKey.entries()) {
        const active = timestamps.filter((t) => now - t < windowMs);
        if (active.length === 0) {
          hitsByKey.delete(k);
        } else {
          hitsByKey.set(k, active);
        }
      }
    }

    return true;
  };
}

export function clampScore(value: unknown, fallback = 50): number {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(100, Math.max(0, Math.round(num)));
}

export function cleanStringArray(value: unknown, maxItems = 5, maxItemLength = 260): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    .map((item) => item.trim().slice(0, maxItemLength))
    .slice(0, maxItems);
}

export function sanitizeLlmEvaluation(
  raw: unknown,
  fallbacks: { seniorAnswer: string; seniorTakeaways: string[] }
): SanitizedEvaluationPayload {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error('Evaluation response must be a JSON object.');
  }

  const obj = raw as Record<string, unknown>;
  const rawBreakdown =
    obj.breakdown && typeof obj.breakdown === 'object' && !Array.isArray(obj.breakdown)
      ? (obj.breakdown as Record<string, unknown>)
      : {};

  const verdict =
    typeof obj.verdict === 'string' && VALID_VERDICTS.has(obj.verdict as HireVerdict)
      ? (obj.verdict as HireVerdict)
      : 'Needs Work';

  const interviewerReply =
    typeof obj.interviewerReply === 'string' && obj.interviewerReply.trim().length > 0
      ? obj.interviewerReply.trim().slice(0, 1200)
      : 'Good perspective—let us keep moving.';

  const seniorAnswer =
    typeof obj.seniorAnswer === 'string' && obj.seniorAnswer.trim().length > 0
      ? obj.seniorAnswer.trim().slice(0, 3000)
      : fallbacks.seniorAnswer;

  const parsedTakeaways = cleanStringArray(obj.seniorTakeaways, 5, 240);

  return {
    overall: clampScore(obj.overall, 50),
    verdict,
    breakdown: {
      technicalDepth: clampScore(rawBreakdown.technicalDepth, 50),
      communication: clampScore(rawBreakdown.communication, 50),
      problemSolving: clampScore(rawBreakdown.problemSolving, 50),
      confidence: clampScore(rawBreakdown.confidence, 50),
    },
    strengths: cleanStringArray(obj.strengths, 4, 240),
    redFlags: cleanStringArray(obj.redFlags, 5, 240),
    interviewerReply,
    seniorAnswer,
    seniorTakeaways:
      parsedTakeaways.length > 0 ? parsedTakeaways : fallbacks.seniorTakeaways,
  };
}
