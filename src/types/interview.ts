export type RoleId =
  | 'frontend-react'
  | 'backend-node-go'
  | 'system-design'
  | 'ai-engineer';

export type PersonaId = 'chill-cto' | 'strict-faang' | 'system-guru';

export type AppLocale = 'en' | 'ru';

export type EngineMode = 'smart-sim' | 'gemini-live';

export type InterviewerStatus = 'ready' | 'listening' | 'thinking';

export type HireVerdict =
  | 'Strong Hire'
  | 'Hire'
  | 'Lean Hire'
  | 'Needs Work';

export interface ScoreBreakdown {
  technicalDepth: number;
  communication: number;
  problemSolving: number;
  confidence: number;
}

export interface KeyConcept {
  label: string;
  keywords: string[];
  weight: number;
  redFlagHint: string;
}

export interface InterviewQuestion {
  id: string;
  topic: string;
  prompt: string;
  personaPrompts: Record<PersonaId, string>;
  keyConcepts: KeyConcept[];
  seniorAnswer: string;
  seniorCode?: string;
  seniorTakeaways: string[];
  sampleStrongAnswer: string;
}

export interface RoleConfig {
  id: RoleId;
  label: string;
  shortLabel: string;
  levelTag: string;
  focusSummary: string;
}

export interface PersonaConfig {
  id: PersonaId;
  name: string;
  badge: string;
  emoji: string;
  title: string;
  tagline: string;
  avatarUrl: string;
  accentBg: string;
  cardAccentClass: string;
  badgeClass: string;
  strictnessMultiplier: number;
  openingGreeting: (roleLabel: string) => string;
}

export interface EvaluationResult {
  overall: number;
  verdict: HireVerdict;
  breakdown: ScoreBreakdown;
  strengths: string[];
  redFlags: string[];
  interviewerReply: string;
  seniorAnswer: string;
  seniorCode?: string;
  seniorTakeaways: string[];
  source: 'smart-sim' | 'gemini-live';
}

export interface TurnRecord {
  questionId: string;
  topic: string;
  questionPrompt: string;
  answerText: string;
  evaluation: EvaluationResult;
}

export interface ChatMessage {
  id: string;
  sender: 'interviewer' | 'candidate';
  text: string;
  topic?: string;
  questionNumber?: number;
  totalQuestions?: number;
  timestamp: string;
  scoreSnapshot?: {
    overall: number;
    verdict: HireVerdict;
    strengths: string[];
    redFlags: string[];
  };
}
