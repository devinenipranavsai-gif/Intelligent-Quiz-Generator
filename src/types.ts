export type SourceMode = "pdf" | "url" | "text";

export type DifficultyLevel = "Easy" | "Medium" | "Hard";

export type QuizType = "Multiple Choice Questions";

export interface Question {
  id: string;
  question: string;
  options: string[];
  answer: string;
  explanation: string;
  userSelected?: string;
  isCorrect?: boolean;
}

export interface QuizGenerationMeta {
  totalGenerated: number;
  difficulty: DifficultyLevel;
  characterCount: number;
  sourceMode?: SourceMode;
  sourceTitle?: string;
}

export type PerformanceTier = "Excellent" | "Good" | "Average" | "Needs Improvement";

export interface QuizScoreSummary {
  totalQuestions: number;
  answeredCount: number;
  correctAnswers: number;
  wrongAnswers: number;
  unansweredQuestions: number;
  score: number;
  percentage: number;
  performanceTier: PerformanceTier;
  submittedAt: string;
}

export interface TableRowData {
  questionNumber: number;
  questionText: string;
  selectedAnswer: string;
  correctAnswer: string;
  result: "Correct" | "Wrong" | "Unanswered";
  explanation: string;
}

export interface ShuffleLog {
  questionIndex: number;
  question: string;
  originalOptions: string[];
  shuffledOptions: string[];
  correctAnswer: string;
}
