import { PERSONAS } from '../data/interviewBank';
import { QUESTION_RU } from '../data/i18n';
import type {
  AppLocale,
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

const RU_TRADEOFF_SIGNALS = [
  'компромисс',
  'вместо',
  'однако',
  'при этом',
  'поэтому',
  'за счет',
  'задержка',
  'задержк',
  'латент',
  'пропускн',
  'памят',
  'сложност',
  'крайн',
  'отказ',
  'узк',
  'масштаб',
  'стоимост',
  'сначала',
  'во-вторых',
  'затем',
  'потому что',
  'нагрузк',
  'таймаут',
  'бэкпреш',
  'кэш',
  'кеш',
  'изоляц',
  'мс',
  'tco',
  'риск',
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

const RU_HEDGING_PHRASES = [
  'наверное',
  'может быть',
  'не уверен',
  'кажется',
  'вроде',
  'хз',
  'не знаю',
  'как-то так',
  'примерно',
  'просто постав',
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

const RU_ASSERTIVE_SIGNALS = [
  'я бы',
  'сначала',
  'построю',
  'использую',
  'измерю',
  'профилиру',
  'гарантиру',
  'предотврат',
  'изолиру',
  'разделю',
  'ограничу',
  'добавлю',
  'включу',
  'вынесу',
  'заменю',
  'поставлю',
  'сделаю',
  'стандартизиру',
  'применя',
  'оборачив',
  'исключ',
  'обязательно',
];

function normalizeForMatch(text: string): string {
  return text.trim().toLowerCase().replace(/ё/g, 'е');
}

export interface EvaluateAnswerInput {
  roleId: RoleId;
  personaId: PersonaId;
  question: InterviewQuestion;
  answerText: string;
  locale?: AppLocale;
}

export function evaluateAnswer({
  personaId,
  question,
  answerText,
  locale = 'en',
}: EvaluateAnswerInput): EvaluationResult {
  const persona = PERSONAS.find((p) => p.id === personaId) ?? PERSONAS[0];
  const normalized = normalizeForMatch(answerText);
  const words = normalized.split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  const ruQuestion = QUESTION_RU[question.id];
  const matchedConcepts: string[] = [];
  const missedFlags: string[] = [];
  let earnedWeight = 0;
  let totalWeight = 0;

  for (let i = 0; i < question.keyConcepts.length; i++) {
    const concept = question.keyConcepts[i];
    const ruConcept = ruQuestion?.concepts[i];
    totalWeight += concept.weight;

    const hitEn = concept.keywords.some((kw) =>
      normalized.includes(kw.toLowerCase())
    );
    const hitRu = ruConcept
      ? ruConcept.ruKeywords.some((kw) =>
          normalized.includes(normalizeForMatch(kw))
        )
      : false;

    if (hitEn || hitRu) {
      earnedWeight += concept.weight;
      matchedConcepts.push(
        locale === 'ru' && ruConcept ? ruConcept.label : concept.label
      );
    } else {
      missedFlags.push(
        locale === 'ru' && ruConcept ? ruConcept.redFlagHint : concept.redFlagHint
      );
    }
  }

  const conceptRatio = totalWeight > 0 ? earnedWeight / totalWeight : 0;

  const allTradeoffSignals = [...TRADEOFF_SIGNALS, ...RU_TRADEOFF_SIGNALS];
  const allHedgingPhrases = [...HEDGING_PHRASES, ...RU_HEDGING_PHRASES];
  const allAssertiveSignals = [...ASSERTIVE_SIGNALS, ...RU_ASSERTIVE_SIGNALS];

  const tradeoffHits = allTradeoffSignals.filter((sig) =>
    normalized.includes(sig)
  ).length;
  const hedgeHits = allHedgingPhrases.filter((phrase) =>
    normalized.includes(phrase)
  ).length;
  const assertiveHits = allAssertiveSignals.filter((sig) =>
    normalized.includes(sig)
  ).length;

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
      locale === 'ru'
        ? `Раскрыты ключевые темы: ${matchedConcepts.slice(0, 2).join(' и ')}.`
        : `Nailed key concepts: ${matchedConcepts.slice(0, 2).join(' & ')}.`
    );
  }
  if (tradeoffHits >= 2) {
    strengths.push(
      locale === 'ru'
        ? 'Чётко обозначены инженерные компромиссы и сценарии отказов.'
        : 'Articulated explicit engineering trade-offs and failure modes.'
    );
  }
  if (assertiveHits >= 2 && hedgeHits === 0 && wordCount >= 25) {
    strengths.push(
      locale === 'ru'
        ? 'Уверенная и структурированная подача уровня Senior без лишних сомнений.'
        : 'Crisp, structured Senior-level delivery with zero hedging.'
    );
  }
  if (strengths.length === 0) {
    strengths.push(
      locale === 'ru'
        ? 'Есть попытка прямого ответа — добавьте конкретные механизмы и метрики.'
        : 'Attempted a direct answer—add concrete mechanisms and metrics next.'
    );
  }

  const redFlags: string[] = [...missedFlags];
  if (wordCount < 18) {
    redFlags.unshift(
      locale === 'ru'
        ? 'Ответ слишком короткий (<18 слов) — не хватает архитектурной глубины уровня Senior.'
        : 'Answer is too brief (<18 words) to demonstrate Senior-level architectural depth.'
    );
  }
  if (hedgeHits > 0) {
    redFlags.push(
      locale === 'ru'
        ? 'Использованы неуверенные формулировки («наверное», «кажется», «не уверен»), снижающие вес ответа.'
        : 'Used hedging phrases ("maybe", "I guess", "not sure") that reduce executive confidence.'
    );
  }
  if (
    tradeoffHits === 0 &&
    wordCount >= 18 &&
    matchedConcepts.length < question.keyConcepts.length
  ) {
    redFlags.push(
      locale === 'ru'
        ? 'Не хватает явных компромиссов, оценок задержек/сложности или разбора крайних случаев.'
        : 'Missing explicit trade-offs, latency/complexity numbers, or fallback edge cases.'
    );
  }

  const trimmedFlags = redFlags.slice(0, 4);

  const interviewerReply = buildPersonaReply({
    personaId,
    overall,
    matchedCount: matchedConcepts.length,
    totalConcepts: question.keyConcepts.length,
    topStrength: matchedConcepts[0],
    topRedFlag: trimmedFlags[0],
    locale,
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
    seniorAnswer:
      locale === 'ru' && ruQuestion ? ruQuestion.seniorAnswer : question.seniorAnswer,
    seniorCode: question.seniorCode,
    seniorTakeaways:
      locale === 'ru' && ruQuestion
        ? ruQuestion.seniorTakeaways
        : question.seniorTakeaways,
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
  locale,
}: {
  personaId: PersonaId;
  overall: number;
  matchedCount: number;
  totalConcepts: number;
  topStrength?: string;
  topRedFlag?: string;
  locale: AppLocale;
}): string {
  if (locale === 'ru') {
    if (personaId === 'chill-cto') {
      if (overall >= 80) {
        return `Отличный практичный разбор — особенно здорово, что затронули тему «${topStrength ?? 'продакшн-компромиссов'}». Именно такая инженерная интуиция нам и нужна.`;
      }
      if (overall >= 60) {
        return `Неплохой старт (${matchedCount}/${totalConcepts} ключевых аспектов). На что обратить внимание для прода: ${topRedFlag ?? 'стоит чуть глубже раскрыть крайние случаи.'}`;
      }
      return `Ценю прямоту, но для Senior-секции ответ пока поверхностный. Главный пробел: ${topRedFlag ?? 'опишите конкретные механизмы реализации.'}`;
    }

    if (personaId === 'strict-faang') {
      if (overall >= 82) {
        return `Сильный технический сигнал. Вы чётко закрыли ${matchedCount}/${totalConcepts} ключевых механизмов, включая «${topStrength ?? 'обработку сбоев'}».`;
      }
      if (overall >= 62) {
        return `Приемлемо, но до планки Staff не дотягивает. Закрыто ${matchedCount}/${totalConcepts} пунктов, при этом остался заметный пробел: ${topRedFlag ?? 'недостаёт строгости в сценариях отказа.'}`;
      }
      return `На этой планке такой ответ не пройдёт. Красный флаг: ${topRedFlag ?? 'недостаточная техническая глубина и отсутствие разбора edge cases.'}`;
    }

    if (overall >= 80) {
      return `Чистая ментальная модель. Опора на «${topStrength ?? 'системные инварианты'}» сохраняет устойчивость архитектуры под нагрузкой.`;
    }
    if (overall >= 60) {
      return `Направление верное, но в архитектуре остаётся уязвимый шов: ${topRedFlag ?? 'уточните узкое место и границы отказов.'}`;
    }
    return `Давайте уточним модель от первых принципов. Главная слепая зона: ${topRedFlag ?? 'упущены ключевые узкие места и инварианты.'}`;
  }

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
