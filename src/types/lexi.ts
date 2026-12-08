export type WordType = 'noun' | 'verb' | 'adjective' | 'adverb' | 'phrase';

export type Article = 'der' | 'die' | 'das';

export type LearningStatus = 'new' | 'learning' | 'review' | 'learned';

export interface Level {
  id: string;
  code: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
  name: string;
  description: string;
  passPercent: number;
  sortOrder: number;
}

export interface Unit {
  id: string;
  levelId: string;
  title: string;
  subtitle: string;
  passPercent: number;
  sortOrder: number;
}

export interface Word {
  id: string;
  unitId: string;
  word: string;
  article?: Article;
  plural?: string;
  wordType: WordType;
  translation: string;
  exampleDe: string;
  exampleTr: string;
}

export interface WordProgress {
  wordId: string;
  status: LearningStatus;
  correctCount: number;
  wrongCount: number;
  streak: number;
  intervalDays: number;
  dueAt: number; // epoch ms
  lastReviewedAt: number;
}

export interface UnitProgress {
  unitId: string;
  bestScore: number;
  practiceDone: boolean;
  completedAt: number | null;
}

export interface TestResultRecord {
  id: string;
  type: 'unit' | 'level';
  targetId: string;
  targetTitle: string;
  score: number;
  total: number;
  percent: number;
  passed: boolean;
  createdAt: number;
}

export type QuestionType = 'de2tr' | 'tr2de' | 'article' | 'spelling' | 'listening';

export interface QuizQuestion {
  id: string;
  wordId: string;
  type: QuestionType;
  prompt: string;
  sub: string;
  word: string;
  answer: string;
  options: string[];
  isInput: boolean;
}

export interface UserProfile {
  name: string;
  email: string;
  institution: string;
  dailyGoal: number;
  unlockAllLevels: boolean;
}

export interface LexiStoreState {
  profile: UserProfile;
  wordProgress: Record<string, WordProgress>;
  unitProgress: Record<string, UnitProgress>;
  passedLevels: string[];
  testResults: TestResultRecord[];
  dailyLogs: Record<string, number>; // YYYY-MM-DD -> words studied
}
