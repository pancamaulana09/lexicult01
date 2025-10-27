// Enums
export type CEFRLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';
export type Mode = 'RECALL' | 'RECOGNITION';

// Models
export interface User {
  id: number;
  clerkId: string;
  email: string;
  name?: string;
  imageUrl?: string;
  displayName: string;
  bio?: string;
  location?: string;
  dailyGoal: number;
  totalXp: number;
  totalStreak: number;
  longestStreak: number;
  studyTime: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Language {
  id: number;
  code: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface VocabWord {
  id: string;
  slug: string;
  term: string;
  translation: string;
  phonetic?: string;
  partOfSpeech?: string;
  gender?: string;
  definition?: string;
  example?: string;
  exampleTranslation?: string;
  audioUrl?: string;
  imageUrl?: string;
  level: CEFRLevel;
  difficulty: Difficulty;
  tags: string[];
  languageId: number;
  createdAt: Date;
  updatedAt: Date;
  userProgress?: VocabProgress;
}

export interface VocabProgress {
  id: string;
  userId: number;
  vocabId: string;
  score: number;
  attempts: number;
  correctCount: number;
  incorrectCount: number;
  xpEarned: number;
  strength?: number;
  lastReviewedAt?: Date;
  nextReviewAt?: Date;
  completed: boolean;
  completedAt?: Date;
  updatedAt: Date;
}

export interface VocabAttemptLog {
  id: string;
  userId: number;
  vocabId: string;
  mode: string;
  answer: string;
  correct: boolean;
  createdAt: Date;
}

export interface VocabDeck {
  id: string;
  slug: string;
  title: string;
  description?: string;
  tags: string[];
  languageId: number;
  createdAt: Date;
  updatedAt: Date;
  words?: DeckWord[];
  userProgress?: {
    completed: boolean;
    progress: number;
  };
}

export interface DeckWord {
  id: string;
  deckId: string;
  vocabId: string;
  vocab?: VocabWord;
}

export interface XPEvent {
  id: string;
  userId: number;
  amount: number;
  source: 'deck_completion' | 'difficulty_completion' | 'review_session';
  description: string;
  createdAt: Date;
}