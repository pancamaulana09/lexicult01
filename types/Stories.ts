// types/story.ts
export interface Story {
  id: string;
  title: string;
  cefr: string; // e.g., "B1"
  progress: number; // 0–100
  hasAudio: boolean;
  estimatedTime: number; // in minutes
  author: string;
  category: string;

  // Associated data
  content: StoryContent;
  quiz?: QuizQuestion[];
}

export interface StoryContent {
  id: string;
  content: string; // Plain text or basic HTML
  vocabulary?: DictionaryEntryWithTerm[]; // Extended with term
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correct: number;
}

export interface DictionaryEntry {
  definition: string;
  level: string;
  examples?: string[];
}

// Extended version with `term` for mapping
export interface DictionaryEntryWithTerm extends DictionaryEntry {
  term: string;
}