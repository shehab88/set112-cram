export type ModuleId =
  | 'basics'
  | 'operators'
  | 'selection'
  | 'loops'
  | 'arrays1d'
  | 'arrays2d'
  | 'functions';

export type ExamWeight = 'CRITICAL' | 'HIGH' | 'MEDIUM';

export type MasteryStatus = 'unseen' | 'weak' | 'learning' | 'mastered';

export type NavTab =
  | 'dashboard'
  | 'cram'
  | 'tracer'
  | 'drills'
  | 'blueprints'
  | 'exam';

export interface CheatRule {
  title: string;
  code?: string;
  note: string;
  trap?: boolean;
}

export interface ModuleInfo {
  id: ModuleId;
  number: number;
  title: string;
  shortTitle: string;
  sources: string[];
  weight: ExamWeight;
  estMinutes: number;
  summary: string;
  keyTakeaways: string[];
  cheatRules: CheatRule[];
  commonTraps: {
    bad: string;
    good: string;
    why: string;
  }[];
}

export interface TraceStep {
  line: number;
  vars: Record<string, string | number | boolean>;
  changed?: string[];
  arrayState?: {
    name: string;
    values: (number | string)[];
    highlightIdx?: number;
    readIdx?: number;
  };
  condition?: {
    expr: string;
    result: 'true' | 'false' | 'short-circuit' | 'info';
  };
  output?: string;
  note: string;
}

export interface TraceProblem {
  id: string;
  moduleId: ModuleId;
  title: string;
  source: string;
  difficulty: 'Exam Classic' | 'Killer Trap' | 'Core';
  highPriority?: boolean;
  code: string;
  expectedOutput: string;
  acceptedOutputs?: string[];
  choices: string[];
  hint: string;
  trapTag: string;
  explanation: string;
  professorNote?: string;
  steps: TraceStep[];
}

export type DrillCategory =
  | 'validity'
  | 'expression'
  | 'rewrite'
  | 'debug'
  | 'concept';

export interface DrillQuestion {
  id: string;
  moduleId: ModuleId;
  category: DrillCategory;
  source: string;
  highPriority?: boolean;
  prompt: string;
  code?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  ruleBadge: string;
}

export interface BlueprintBlank {
  id: string;
  answer: string;
  accepted?: string[];
  hint: string;
}

export interface CodeBlueprint {
  id: string;
  moduleId: ModuleId;
  title: string;
  source: string;
  probability: 'VERY HIGH' | 'HIGH' | 'CLASSIC';
  problemStatement: string;
  recipeSteps: string[];
  templateCode: string;
  blanks: BlueprintBlank[];
  fullCode: string;
  sampleIO: string;
  gradingChecklist: string[];
}

export interface MockExamSection {
  title: string;
  marks: number;
  instructions: string;
  traceIds?: string[];
  drillIds?: string[];
  blueprintIds?: string[];
}

export interface MockExam {
  id: string;
  title: string;
  subtitle: string;
  durationMinutes: number;
  totalMarks: number;
  sections: MockExamSection[];
}

export interface ProgressState {
  traces: Record<string, MasteryStatus>;
  drills: Record<string, MasteryStatus>;
  blueprints: Record<string, MasteryStatus>;
  cramRead: Record<string, boolean>;
  streak: number;
  bestStreak: number;
  totalAnswered: number;
  totalCorrect: number;
  examScores: { examId: string; score: number; total: number; date: string }[];
}
