import { PERSONAS } from '../data/interviewBank';
import type {
  EvaluationResult,
  HireVerdict,
  InterviewQuestion,
  PersonaId,
  RoleId,
  ScoreBreakdown,
  TurnRecord,
} from '../types/interview';

function clampScore(value: number, min = 18, max = 99): number {
  return Math.max(min, Math.min(max, Math.round(value)));
}

export function getVerdictLabel(score: number): HireVerdict {
  if (score >= 82) return 'Strong Hire';
  if (score >= 68) return 'Hire';
  if (score >= 52) return 'Lean Hire';
  return 'Needs Work';
}

const TRADEOFF_SIGNALS = [
  'trade-off',
  'tradeoff',
  'however',
  'versus',
  'vs',
  'instead',
  'latency',
  'throughput',
  'memory',
  'complexity',
  'edge case',
  'fallback',
  'bottleneck',
  'failure',
  'scale',
  'cost',
  'first',
  'second',
  'finally',
  'because',
  'while',
  'whereas',
  'brittle',
  'overhead',
  'timeout',
  'failover',
  'isolation',
  'residency',
  'backpressure',
  'qps',
  '1m/sec',
  '80k',
  '10m',
  'balance',
  'ms',
  'cache',
];

const HEDGING_PHRASES = [
  'i guess',
  'maybe',
  'not sure',
  'probably just',
  'idk',
  "don't know",
  'dont know',
  'kind of',
  'sort of',
  'whatever',
  'something like that',
];

const ASSERTIVE_SIGNALS = [
  'i would',
  'i first',
  'i build',
  'i use',
  'i combine',
  'specifically',
  'to prevent',
  'guarantee',
  'measure',
  'profile',
  'enforce',
  'because',
  'ensures',
  'isolates',
  'reserves',
];

export interface EvaluateAnswerInput {
  roleId: RoleId;
  personaId: PersonaId;
  question: InterviewQuestion;
  answerText: string;
}

export function evaluateAnswer({
  personaId,
  question,
  answerText,
}: EvaluateAnswerInput): EvaluationResult {
  const persona = PERSONAS.find((p) => p.id === personaId) ?? PERSONAS[0];
  const normalized = answerText.trim().toLowerCase();
  const words = normalized.split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  const matchedConcepts: string[] = [];
  const missedFlags: string[] = [];
  let earnedWeight = 0;
  let totalWeight = 0;

  for (const concept of question.keyConcepts) {
    totalWeight += concept.weight;
    const hit = concept.keywords.some((kw) => normalized.includes(kw.toLowerCase()));
    if (hit) {
      earnedWeight += concept.weight;
      matchedConcepts.push(concept.label);
    } else {
      missedFlags.push(concept.redFlagHint);
    }
  }

  const conceptRatio = totalWeight > 0 ? earnedWeight / totalWeight : 0;

  const tradeoffHits = TRADEOFF_SIGNALS.filter((sig) => normalized.includes(sig)).length;
  const hedgeHits = HEDGING_PHRASES.filter((phrase) => normalized.includes(phrase)).length;
  const assertiveHits = ASSERTIVE_SIGNALS.filter((sig) => normalized.includes(sig)).length;

  // Length adequacy curve: < 12 words is very thin; 35-95 words is strong senior conciseness
  const lengthScore =
    wordCount <= 4
      ? 12
      : wordCount < 15
        ? 34
        : wordCount < 30
          ? 58
          : wordCount < 55
            ? 78
            : 90;

  const strictness = persona.strictnessMultiplier;

  const rawTech = 26 + conceptRatio * 70 - (strictness > 1 ? 4 : 0);
  const rawProblem =
    28 + conceptRatio * 48 + Math.min(22, tradeoffHits * 6) - (wordCount < 15 ? 12 : 0);
  const rawComm =
    lengthScore * 0.65 +
    Math.min(28, tradeoffHits * 5 + assertiveHits * 4) +
    (wordCount >= 25 && wordCount <= 160 ? 10 : 0) -
    hedgeHits * 7;
  const rawConfidence =
    45 +
    conceptRatio * 34 +
    Math.min(18, assertiveHits * 5) -
    hedgeHits * 11 -
    (wordCount < 12 ? 18 : 0);

  // Apply persona weighting bias cleanly
  const technicalDepth = clampScore(
    personaId === 'strict-faang' ? rawTech - 3 : rawTech
  );
  const problemSolving = clampScore(
    personaId === 'system-guru' ? rawProblem + (tradeoffHits >= 2 ? 3 : -4) : rawProblem
  );
  const communication = clampScore(
    personaId === 'chill-cto' ? rawComm + 3 : rawComm
  );
  const confidence = clampScore(rawConfidence);

  const overall = clampScore(
    technicalDepth * 0.36 +
      problemSolving * 0.28 +
      communication * 0.2 +
      confidence * 0.16
  );

  const verdict = getVerdictLabel(overall);

  const strengths: string[] = [];
  if (matchedConcepts.length > 0) {
    strengths.push(
      `Nailed key concepts: ${matchedConcepts.slice(0, 2).join(' & ')}.`
    );
  }
  if (tradeoffHits >= 2) {
    strengths.push('Articulated explicit engineering trade-offs and failure modes.');
  }
  if (assertiveHits >= 2 && hedgeHits === 0 && wordCount >= 25) {
    strengths.push('Crisp, structured Senior-level delivery with zero hedging.');
  }
  if (strengths.length === 0) {
    strengths.push('Attempted a direct answer—add concrete mechanisms and metrics next.');
  }

  const redFlags: string[] = [...missedFlags];
  if (wordCount < 18) {
    redFlags.unshift(
      'Answer is too brief (<18 words) to demonstrate Senior-level architectural depth.'
    );
  }
  if (hedgeHits > 0) {
    redFlags.push(
      'Used hedging phrases ("maybe", "I guess", "not sure") that reduce executive confidence.'
    );
  }
  if (
    tradeoffHits === 0 &&
    wordCount >= 18 &&
    matchedConcepts.length < question.keyConcepts.length
  ) {
    redFlags.push('Missing explicit trade-offs, latency/complexity numbers, or fallback edge cases.');
  }

  const trimmedFlags = redFlags.slice(0, 4);

  const interviewerReply = buildPersonaReply({
    personaId,
    overall,
    matchedCount: matchedConcepts.length,
    totalConcepts: question.keyConcepts.length,
    topStrength: matchedConcepts[0],
    topRedFlag: trimmedFlags[0],
  });

  return {
    overall,
    verdict,
    breakdown: {
      technicalDepth,
      communication,
      problemSolving,
      confidence,
    },
    strengths,
    redFlags: trimmedFlags,
    interviewerReply,
    seniorAnswer: question.seniorAnswer,
    seniorCode: question.seniorCode,
    seniorTakeaways: question.seniorTakeaways,
    source: 'smart-sim',
  };
}

function buildPersonaReply({
  personaId,
  overall,
  matchedCount,
  totalConcepts,
  topStrength,
  topRedFlag,
}: {
  personaId: PersonaId;
  overall: number;
  matchedCount: number;
  totalConcepts: number;
  topStrength?: string;
  topRedFlag?: string;
}): string {
  if (personaId === 'chill-cto') {
    if (overall >= 80) {
      return `Love that practical breakdown—especially bringing up ${topStrength ?? 'real production trade-offs'}. That's the exact instinct we want on our team.`;
    }
    if (overall >= 60) {
      return `Solid start (${matchedCount}/${totalConcepts} core pieces covered). One watch-out for prod: ${topRedFlag ?? 'dig a little deeper into edge cases.'}`;
    }
    return `Appreciate the honesty, though that felt a bit surface-level for a senior loop. Biggest gap to tighten up: ${topRedFlag ?? 'walk through concrete mechanisms.'}`;
  }

  if (personaId === 'strict-faang') {
    if (overall >= 82) {
      return `Strong technical signal. You hit ${matchedCount}/${totalConcepts} core mechanisms cleanly, including ${topStrength ?? 'failure handling'}.`;
    }
    if (overall >= 62) {
      return `Acceptable, not yet Staff-bar. You covered ${matchedCount}/${totalConcepts} expected areas, but left an obvious gap: ${topRedFlag ?? 'missing failure-mode rigor.'}`;
    }
    return `That wouldn't clear the bar here. Red flag: ${topRedFlag ?? 'insufficient technical depth and missing edge-case analysis.'}`;
  }

  // system-guru
  if (overall >= 80) {
    return `Clean mental model. Grounding your answer in ${topStrength ?? 'system invariants'} keeps the design resilient under load.`;
  }
  if (overall >= 60) {
    return `Reasonable direction, though the architecture still has an exposed seam: ${topRedFlag ?? 'clarify the bottleneck and failure boundaries.'}`;
  }
  return `Let's sharpen the first-principles model here. Primary blind spot: ${topRedFlag ?? 'you skipped core bottlenecks and invariants.'}`;
}

export function computeSessionAggregate(turns: TurnRecord[]): {
  overall: number;
  verdict: HireVerdict;
  breakdown: ScoreBreakdown;
} {
  if (turns.length === 0) {
    return {
      overall: 0,
      verdict: 'Needs Work',
      breakdown: {
        technicalDepth: 0,
        communication: 0,
        problemSolving: 0,
        confidence: 0,
      },
    };
  }

  const sum = turns.reduce(
    (acc, t) => {
      acc.overall += t.evaluation.overall;
      acc.technicalDepth += t.evaluation.breakdown.technicalDepth;
      acc.communication += t.evaluation.breakdown.communication;
      acc.problemSolving += t.evaluation.breakdown.problemSolving;
      acc.confidence += t.evaluation.breakdown.confidence;
      return acc;
    },
    { overall: 0, technicalDepth: 0, communication: 0, problemSolving: 0, confidence: 0 }
  );

  const count = turns.length;
  const overall = Math.round(sum.overall / count);
  return {
    overall,
    verdict: getVerdictLabel(overall),
    breakdown: {
      technicalDepth: Math.round(sum.technicalDepth / count),
      communication: Math.round(sum.communication / count),
      problemSolving: Math.round(sum.problemSolving / count),
      confidence: Math.round(sum.confidence / count),
    },
  };
}
