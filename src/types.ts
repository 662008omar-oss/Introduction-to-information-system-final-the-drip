export type AppTab = 'bank' | 'doctor' | 'doctor-pdf' | 'solved' | 'summary' | 'exam' | 'grader';

export type LanguageMode = 'BOTH' | 'EN' | 'AR';

export type QualityMode = 'ultra' | 'lite' | 'off';

export type ThemeMode = 'dark' | 'light';

export type BankViewMode = 'practice' | 'exam' | 'flashcard';

export type QuestionType = 'mcq' | 'tf' | 'short' | 'essay';

export interface BilingualText {
  en: string;
  ar: string;
}

export interface DoctorDefinition {
  id: string;
  number: number;
  term: BilingualText;
  definition: BilingualText;
  hint: BilingualText;
  keywords: string[];
  keywordsAr: string[];
  example: BilingualText;
}

export interface DoctorMcq {
  id: string;
  number: number;
  question: BilingualText;
  options: { key: 'a' | 'b' | 'c' | 'd'; en: string; ar: string }[];
  correctKey: 'a' | 'b' | 'c' | 'd';
  rationale: BilingualText;
  hint: BilingualText;
}

export interface DoctorCompletion {
  id: string;
  number: number;
  before: BilingualText;
  after: BilingualText;
  canonicalAnswer: BilingualText;
  aliases: string[];
  hint: BilingualText;
  explanation: BilingualText;
}

export interface DoctorTrueFalse {
  id: string;
  number: number;
  statement: BilingualText;
  isTrue: boolean;
  correctedStatement: BilingualText;
  wrongSegment: BilingualText;
  rightSegment: BilingualText;
  requiredKeywords: string[];
  hint: BilingualText;
  explanation: BilingualText;
}

export interface BankQuestion {
  id: string; // e.g. "1.1"
  lecture: number; // 1..9
  type: QuestionType;
  prompt: BilingualText;
  options?: { key: 'a' | 'b' | 'c' | 'd'; en: string; ar: string }[];
  correctOption?: 'a' | 'b' | 'c' | 'd';
  correctBoolean?: boolean;
  answer: BilingualText;
}

export interface LectureMeta {
  number: number;
  title: BilingualText;
  shortTitle: BilingualText;
  focus: BilingualText;
  accentColor: string;
}

export interface DoctorProgress {
  definitions: Record<string, { mastered: boolean; userText: string; matchedRatio: number }>;
  mcq: Record<string, 'a' | 'b' | 'c' | 'd'>;
  completions: Record<string, { value: string; correct: boolean; revealed: boolean }>;
  trueFalse: Record<
    string,
    { selected: boolean | null; correctionText: string; checked: boolean; isCorrect: boolean }
  >;
  applied: {
    part1Input: string;
    part1Correct: boolean;
    part2Input: string;
    part2Correct: boolean;
    part3Input: string;
    part3Correct: boolean;
    part3Revealed: boolean;
  };
}

export interface BankProgress {
  masteredIds: string[];
  weakIds: string[];
  bookmarkedIds: string[];
  mcqAnswers: Record<string, 'a' | 'b' | 'c' | 'd'>;
  tfAnswers: Record<string, boolean>;
  revealedIds: string[];
}

export interface PersistedState {
  version: number;
  doctor: DoctorProgress;
  bank: BankProgress;
  settings: {
    lang: LanguageMode;
    quality: QualityMode;
    theme: ThemeMode;
    sound: boolean;
  };
}
