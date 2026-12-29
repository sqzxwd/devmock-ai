import test from 'node:test';
import assert from 'node:assert/strict';
import { QUESTION_BANK } from '../data/interviewBank';
import {
  computeSessionAggregate,
  evaluateAnswer,
  getVerdictLabel,
} from './evaluator';
import { QUESTION_RU } from '../data/i18n';
import type { TurnRecord } from '../types/interview';

test('getVerdictLabel maps score thresholds accurately', () => {
  assert.equal(getVerdictLabel(92), 'Strong Hire');
  assert.equal(getVerdictLabel(82), 'Strong Hire');
  assert.equal(getVerdictLabel(74), 'Hire');
  assert.equal(getVerdictLabel(58), 'Lean Hire');
  assert.equal(getVerdictLabel(41), 'Needs Work');
});

test('evaluateAnswer rewards comprehensive Senior answer with Strong Hire or Hire and minimal red flags', () => {
  const question = QUESTION_BANK['frontend-react'][0];
  const result = evaluateAnswer({
    roleId: 'frontend-react',
    personaId: 'strict-faang',
    question,
    answerText: question.sampleStrongAnswer,
  });

  assert.ok(result.overall >= 80, `Expected score >= 80, got ${result.overall}`);
  assert.ok(result.breakdown.technicalDepth >= 80);
  assert.ok(result.strengths.length >= 2);
  assert.ok(result.interviewerReply.length > 20);
});

test('evaluateAnswer flags thin and hedging answer with Red Flags', () => {
  const question = QUESTION_BANK['system-design'][0];
  const result = evaluateAnswer({
    roleId: 'system-design',
    personaId: 'strict-faang',
    question,
    answerText: 'I guess maybe just put a Redis cache in front of Postgres, not sure.',
  });

  assert.ok(result.overall < 55, `Expected low score < 55, got ${result.overall}`);
  assert.equal(result.verdict, 'Needs Work');
  assert.ok(
    result.redFlags.some((f) => f.toLowerCase().includes('brief') || f.toLowerCase().includes('hedging')),
    'Expected brief/hedging red flag'
  );
});

test('persona strictness differentiates scores for identical mid-quality input', () => {
  const question = QUESTION_BANK['backend-node-go'][0];
  const midAnswer =
    'Node runs on a single thread event loop so CSV export blocks health checks. We can use worker_threads or streams.';

  const chillEval = evaluateAnswer({
    roleId: 'backend-node-go',
    personaId: 'chill-cto',
    question,
    answerText: midAnswer,
  });
  const faangEval = evaluateAnswer({
    roleId: 'backend-node-go',
    personaId: 'strict-faang',
    question,
    answerText: midAnswer,
  });

  assert.ok(
    chillEval.overall >= faangEval.overall,
    `Expected Chill CTO (${chillEval.overall}) >= Strict FAANG (${faangEval.overall})`
  );
});

test('computeSessionAggregate averages multiple interview turns cleanly', () => {
  const q1 = QUESTION_BANK['ai-engineer'][0];
  const q2 = QUESTION_BANK['ai-engineer'][1];
  const e1 = evaluateAnswer({
    roleId: 'ai-engineer',
    personaId: 'system-guru',
    question: q1,
    answerText: q1.sampleStrongAnswer,
  });
  const e2 = evaluateAnswer({
    roleId: 'ai-engineer',
    personaId: 'system-guru',
    question: q2,
    answerText: 'Maybe use a smaller model.',
  });

  const turns: TurnRecord[] = [
    {
      questionId: q1.id,
      topic: q1.topic,
      questionPrompt: q1.prompt,
      answerText: q1.sampleStrongAnswer,
      evaluation: e1,
    },
    {
      questionId: q2.id,
      topic: q2.topic,
      questionPrompt: q2.prompt,
      answerText: 'Maybe use a smaller model.',
      evaluation: e2,
    },
  ];

  const agg = computeSessionAggregate(turns);
  assert.equal(agg.overall, Math.round((e1.overall + e2.overall) / 2));
  assert.equal(
    agg.breakdown.technicalDepth,
    Math.round((e1.breakdown.technicalDepth + e2.breakdown.technicalDepth) / 2)
  );
});

test('all 20 sampleStrongAnswer responses across every role score high with zero red flags', () => {
  for (const [roleId, questions] of Object.entries(QUESTION_BANK)) {
    for (const q of questions) {
      const res = evaluateAnswer({
        roleId: roleId as keyof typeof QUESTION_BANK,
        personaId: 'strict-faang',
        question: q,
        answerText: q.sampleStrongAnswer,
      });
      assert.ok(
        res.overall >= 80,
        `Expected ${q.id} sample answer >= 80 under Strict FAANG, got ${res.overall}`
      );
      assert.equal(
        res.redFlags.length,
        0,
        `Expected 0 red flags for ${q.id}, got: ${res.redFlags.join(' | ')}`
      );
    }
  }
});

test('all 20 Russian sampleStrongAnswer responses score high with Russian output and zero red flags', () => {
  for (const [roleId, questions] of Object.entries(QUESTION_BANK)) {
    for (const q of questions) {
      const ruQ = QUESTION_RU[q.id];
      assert.ok(ruQ, `Missing Russian translation for ${q.id}`);
      const res = evaluateAnswer({
        roleId: roleId as keyof typeof QUESTION_BANK,
        personaId: 'strict-faang',
        question: q,
        answerText: ruQ.sampleStrongAnswer,
        locale: 'ru',
      });
      assert.ok(
        res.overall >= 80,
        `Expected RU ${q.id} sample answer >= 80 under Strict FAANG, got ${res.overall}`
      );
      assert.equal(
        res.redFlags.length,
        0,
        `Expected 0 red flags for RU ${q.id}, got: ${res.redFlags.join(' | ')}`
      );
      assert.match(res.interviewerReply, /[а-яА-ЯёЁ]/);
      assert.match(res.seniorAnswer, /[а-яА-ЯёЁ]/);
    }
  }
});

test('Russian thin and hedging answer produces Russian red flags', () => {
  const question = QUESTION_BANK['system-design'][0];
  const res = evaluateAnswer({
    roleId: 'system-design',
    personaId: 'strict-faang',
    question,
    answerText: 'Наверное, может быть просто поставим Redis кэш, не уверен.',
    locale: 'ru',
  });

  assert.ok(res.overall < 55, `Expected low score < 55, got ${res.overall}`);
  assert.equal(res.verdict, 'Needs Work');
  assert.ok(
    res.redFlags.some((f) => f.includes('короткий') || f.includes('неуверенные')),
    `Expected Russian brief/hedging red flag, got: ${res.redFlags.join(' | ')}`
  );
  assert.match(res.interviewerReply, /[а-яА-ЯёЁ]/);
});
