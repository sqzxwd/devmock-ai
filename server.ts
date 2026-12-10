import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const ROLE_LABELS: Record<string, string> = {
  'frontend-react': 'Senior Frontend React Engineer',
  'backend-node-go': 'Senior Backend Node.js / Go Engineer',
  'system-design': 'Principal System Design Architect',
  'ai-engineer': 'Senior Applied AI / LLM Systems Engineer',
};

const PERSONA_GUIDELINES: Record<string, string> = {
  'chill-cto':
    'You are Alex Rivera, Co-Founder & CTO at a Series B startup. You value shipping velocity, clear production instincts, and realistic trade-offs over rote academic trivia. Give encouraging yet candid feedback.',
  'strict-faang':
    'You are Marcus Vance, a strict BigTech Staff Software Engineer & Bar Raiser. Hold an uncompromising bar: penalize vague hand-waving, missing edge cases, lack of Big-O / latency numbers, and hedging.',
  'system-guru':
    'You are Dr. Elena Rostova, Principal Architect in Distributed Systems. Reason from first principles, scrutinize invariants, bottlenecks, tail latency, and failure boundaries.',
};

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    res.json({
      ok: true,
      geminiConfigured: Boolean(apiKey && apiKey !== 'MY_GEMINI_API_KEY'),
    });
  });

  app.post('/api/interview/evaluate', async (req, res) => {
    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured in Settings > Secrets. Switch to Smart Sim mode or add your API key.',
      });
      return;
    }

    const { roleId, personaId, topic, questionPrompt, answerText, nextQuestionPrompt } =
      req.body ?? {};

    if (
      typeof roleId !== 'string' ||
      typeof personaId !== 'string' ||
      typeof questionPrompt !== 'string' ||
      typeof answerText !== 'string' ||
      answerText.trim().length < 2
    ) {
      res.status(400).json({
        error: 'Invalid interview payload. Please provide a non-empty answer.',
      });
      return;
    }

    const roleLabel = ROLE_LABELS[roleId] ?? 'Senior Software Engineer';
    const personaGuide =
      PERSONA_GUIDELINES[personaId] ?? PERSONA_GUIDELINES['chill-cto'];

    try {
      const prompt = [
        `Role under evaluation: ${roleLabel}`,
        `Topic: ${typeof topic === 'string' ? topic : 'Technical Engineering'}`,
        `Question asked: ${questionPrompt}`,
        `Candidate's answer: """${answerText.trim()}"""`,
        nextQuestionPrompt
          ? `Note: Keep interviewerReply focused on evaluating this answer (2-3 crisp sentences in character); the next question will follow separately.`
          : `Note: This was the final question of the interview. Give a crisp closing evaluation remark in character.`,
        `Score strictly and realistically between 20 and 98 across technicalDepth, communication, problemSolving, and confidence. Provide concrete missed points as redFlags and concrete wins as strengths.`,
      ].join('\n\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction: `${personaGuide} Evaluate the candidate's technical interview response in professional English. Keep feedback concise, specific, and grounded in what the candidate actually wrote.`,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              overall: {
                type: Type.INTEGER,
                description: 'Overall score from 0 to 100.',
              },
              verdict: {
                type: Type.STRING,
                description: 'One of: Strong Hire, Hire, Lean Hire, Needs Work',
              },
              breakdown: {
                type: Type.OBJECT,
                properties: {
                  technicalDepth: { type: Type.INTEGER },
                  communication: { type: Type.INTEGER },
                  problemSolving: { type: Type.INTEGER },
                  confidence: { type: Type.INTEGER },
                },
                required: [
                  'technicalDepth',
                  'communication',
                  'problemSolving',
                  'confidence',
                ],
              },
              strengths: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '2-3 concise strengths observed in the candidate answer.',
              },
              redFlags: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description:
                  '2-4 specific missed points, technical gaps, or red flags in the candidate answer.',
              },
              interviewerReply: {
                type: Type.STRING,
                description:
                  '2-3 sentences spoken directly by the interviewer persona reacting to this specific answer.',
              },
              seniorAnswer: {
                type: Type.STRING,
                description:
                  'An ideal, concise Senior-level answer covering the architecture, trade-offs, and failure modes.',
              },
              seniorTakeaways: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '3 crisp bullet takeaways for Senior mastery.',
              },
            },
            required: [
              'overall',
              'verdict',
              'breakdown',
              'strengths',
              'redFlags',
              'interviewerReply',
              'seniorAnswer',
              'seniorTakeaways',
            ],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        throw new Error('Empty response received from Gemini model.');
      }

      const parsed = JSON.parse(rawText);
      res.json({
        ...parsed,
        source: 'gemini-live',
      });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Failed to evaluate answer with Gemini API.';
      console.error('Gemini evaluation error:', message);
      res.status(502).json({
        error: `Gemini API evaluation failed: ${message}`,
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`DevMock AI server running on http://localhost:${PORT}`);
  });
}

startServer();
