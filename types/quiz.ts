// types/quiz.ts
export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  answer: string;
  hint?: string;
  explanation?: string;
  difficulty?: 'EASY' | 'MEDIUM' | 'HARD';
  timeLimit?: number;
  type: 'MULTIPLE_CHOICE' | 'TRUE_FALSE' | 'FILL_IN_THE_BLANK';
}

export interface Quiz {
  id: string;
  title: string;
  description: string;
  level: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  questions: QuizQuestion[];
  timeLimit?: number;
  passingScore?: number;
  maxAttempts?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface QuizAttempt {
  id: string;
  userId: string;
  quizId: string;
  answers: Record<string, string>; // questionId -> answer
  score: number;
  completed: boolean;
  timeSpent: number;
  startedAt: Date;
  completedAt?: Date;
  xpEarned: number;
  streakBonus: number;
}

export interface QuizProgress {
  questionId: string;
  answer: string;
  isCorrect: boolean;
  timeSpent: number;
  attempts: number;
  lastAnsweredAt: Date;
  nextReviewAt?: Date;
  strength: number; // SRS strength value
}

export interface QuizSession {
  quiz: Quiz;
  questions: QuizQuestion[];
  currentQuestionIndex: number;
  answers: Record<string, string>;
  timeRemaining: number;
  isCompleted: boolean;
  score: number;
  streak: number;
  xpEarned: number;
  nextReviewAt?: Date;
  startTime: Date;
}

export interface QuizResults {
  quiz: Quiz;
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  incorrectAnswers: number;
  timeSpent: number;
  xpEarned: number;
  streak: number;
  nextReviewAt?: Date;
  answers: Record<string, string>;
  questions: QuizQuestion[];
  performance: {
    accuracy: number;
    averageTimePerQuestion: number;
    difficultyBreakdown: Record<string, number>;
  };
}

export interface SRSConfig {
  intervals: number[]; // Days between reviews
  easeFactor: number;
  minEaseFactor: number;
  maxEaseFactor: number;
  initialStrength: number;
}

export type QuizStatus = 'not-started' | 'in-progress' | 'completed' | 'failed';

export interface QuizStats {
  totalQuizzes: number;
  completedQuizzes: number;
  averageScore: number;
  totalXpEarned: number;
  currentStreak: number;
  longestStreak: number;
  timeSpent: number;
  favoriteTopics: string[];
}