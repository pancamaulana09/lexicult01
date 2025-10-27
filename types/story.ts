export interface Story {
  id: string;
  slug: string;
  title: string;
  description?: string;
  content: string;
  translation?: string;
  level: string; // CEFRLevel
  difficulty: string; // Difficulty
  tags: string[];
  languageId: number;
  audioUrl?: string;
  imageUrl?: string;
  createdAt: Date;
  updatedAt: Date;
  userProgress?: StoryProgress;
  vocabulary?: VocabWord[];
  grammarPoints?: GrammarTopic[];
  quizzes?: StoryQuiz[];
  vocabLinks?: StoryVocabLink[];
  grammarLinks?: StoryGrammarLink[];
  isBookmarked?: boolean;
}

export interface StoryProgress {
  id: string;
  userId: number;
  storyId: string;
  completed: boolean;
  attempts: number;
  score: number;
  xpEarned: number;
  correctCount: number;
  incorrectCount: number;
  completedAt?: Date;
  updatedAt: Date;
}

export interface StoryQuiz {
  id: string;
  storyId: string;
  question: string;
  options: string[];
  answer: string;
  explanation?: string;
  difficulty?: string; // Difficulty
  createdAt: Date;
}

export interface StoryAttemptLog {
  id: string;
  userId: number;
  storyQuizId: string;
  correct: boolean;
  answer: string;
  createdAt: Date;
}

export interface StoryVocabLink {
  id: string;
  storyId: string;
  vocabId: string;
  vocab: VocabWord;
}

export interface StoryGrammarLink {
  id: string;
  storyId: string;
  grammarId: string;
  grammar: GrammarTopic;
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
  level: string; // CEFRLevel
  difficulty: string; // Difficulty
  tags: string[];
  languageId: number;
  createdAt: Date;
  updatedAt: Date;
  userProgress?: VocabProgress;
}

export interface GrammarTopic {
  id: string;
  slug: string;
  title: string;
  shortDesc: string;
  fullDesc: string;
  level: string; // CEFRLevel
  difficulty: string; // Difficulty
  category?: string;
  tags: string[];
  relatedTopics: string[];
  languageId: number;
  createdAt: Date;
  updatedAt: Date;
  userProgress?: GrammarProgress;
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

export interface GrammarProgress {
  id: string;
  userId: number;
  grammarId: string;
  score: number;
  completed: boolean;
  attempts: number;
  xpEarned: number;
  lastReviewedAt?: Date;
  nextReviewAt?: Date;
  strength?: number;
  completedAt?: Date;
  updatedAt: Date;
}