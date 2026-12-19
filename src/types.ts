export type SectionId = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';

export type QuestionType = 'mcq' | 'scenario' | 'sql' | 'python' | 'behavioural';

export type QuestionSetId = 'harder' | 'core' | 'combined';

export type QuestionDifficulty = 'core' | 'harder';

export type Question = {
  id: string;
  displayId?: string;
  difficulty?: QuestionDifficulty;
  section: SectionId;
  type: QuestionType;
  topic: string;
  marks: number;
  prompt: string;
  scenario?: string;
  options?: string[];
  answerIndex?: number;
  modelAnswer?: string;
  explanation: string;
  hints?: string[];
};

export type QuestionSetMeta = {
  id: QuestionSetId;
  label: string;
  shortLabel: string;
  description: string;
  durationSeconds: number;
  totalQuestions: number;
  totalMarks: number;
};

export type SectionMeta = {
  id: SectionId;
  name: string;
  shortName: string;
  questionCount: number;
  totalMarks: number;
  selfMarked: boolean;
  description: string;
};

export type OptionOrderMap = Record<string, number[]>;

export type AnswerMap = Record<string, string | number | undefined>;

export type SelfMarkMap = Record<string, number>;

export type QuestionTimeMap = Record<string, number>;

export type ActiveTestState = {
  attemptId: string;
  questionSet: QuestionSetId;
  startedAt: number;
  endTimeMs: number | null; // null when practiceMode is true
  strictMode: boolean;
  practiceMode: boolean;
  questionOrder: string[]; // array of question IDs in display order
  optionOrders: OptionOrderMap; // questionId -> array of original option indices
  answers: AnswerMap;
  flagged: string[]; // array of flagged question IDs
  revealedExplanations: string[]; // for practice mode open-ended reveal
  currentIndex: number;
  tabSwitchCount: number;
  questionTimeMs: QuestionTimeMap;
  lastQuestionEnteredAt: number;
  isShuffled: boolean;
};

export type SectionScore = {
  earned: number;
  max: number;
};

export type AttemptRecord = {
  id: string;
  questionSet?: QuestionSetId;
  date: string; // ISO string
  score: number;
  maxScore: number;
  sectionScores: Record<SectionId, SectionScore>;
  timeTakenSeconds: number;
  tabSwitchCount: number;
  strictMode: boolean;
  practiceMode: boolean;
  isShuffled: boolean;
  questionOrder: string[];
  optionOrders: OptionOrderMap;
  answers: AnswerMap;
  selfMarks: SelfMarkMap;
  flagged: string[];
  questionTimeMs: QuestionTimeMap;
};

export type ReadinessBand = 'Ready' | 'Nearly there' | 'Needs focus';

export type AppScreen = 'home' | 'test' | 'results';

export type ThemeMode = 'light' | 'dark';
