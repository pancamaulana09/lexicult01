import { 
  CEFRLevel, 
  Difficulty, 
  LearningGoal, 
  LearningStyle, 
  NotificationType, 
  RealtimeEventType 
} from '@prisma/client'

// User Types
export interface AdminUser {
  id: number
  clerkId: string
  email: string
  name?: string
  imageUrl?: string
  displayName: string
  bio?: string
  location?: string
  dailyGoal: number
  totalXp: number
  totalStreak: number
  longestStreak: number
  studyTime: number
  createdAt: Date
  updatedAt: Date
  role: string
  age?: number
  learningGoal?: LearningGoal
  learningStyle: LearningStyle[]
  onboarded: boolean
  onboardingCompletedAt?: Date
}

export interface CreateUserInput {
  clerkId: string
  email: string
  name?: string
  displayName: string
  bio?: string
  location?: string
  dailyGoal?: number
  role?: string
  age?: number
  learningGoal?: LearningGoal
  learningStyle?: LearningStyle[]
}

// Language Types
export interface AdminLanguage {
  id: number
  code: string
  name: string
  createdAt: Date
  updatedAt: Date
}

export interface CreateLanguageInput {
  code: string
  name: string
}

// Story Types
export interface AdminStory {
  id: string
  slug: string
  title: string
  description?: string
  content: string
  translation?: string
  level: CEFRLevel
  difficulty: Difficulty
  tags: string[]
  languageId: number
  audioUrl?: string
  imageUrl?: string
  createdAt: Date
  updatedAt: Date
  language: AdminLanguage
}

export interface CreateStoryInput {
  slug: string
  title: string
  description?: string
  content: string
  translation?: string
  level: CEFRLevel
  difficulty: Difficulty
  tags: string[]
  languageId: number
  audioUrl?: string
  imageUrl?: string
}

// Grammar Types
export interface AdminGrammarTopic {
  id: string
  slug: string
  title: string
  shortDesc: string
  fullDesc: string
  level: CEFRLevel
  difficulty: Difficulty
  category?: string
  tags: string[]
  relatedTopics: string[]
  languageId: number
  createdAt: Date
  updatedAt: Date
  language: AdminLanguage
}

export interface CreateGrammarTopicInput {
  slug: string
  title: string
  shortDesc: string
  fullDesc: string
  level: CEFRLevel
  difficulty: Difficulty
  category?: string
  tags: string[]
  relatedTopics: string[]
  languageId: number
}

// Vocabulary Types
export interface AdminVocabWord {
  id: string
  slug: string
  term: string
  translation: string
  phonetic?: string
  partOfSpeech?: string
  gender?: string
  definition?: string
  example?: string
  exampleTranslation?: string
  audioUrl?: string
  imageUrl?: string
  level: CEFRLevel
  difficulty: Difficulty
  tags: string[]
  languageId: number
  createdAt: Date
  updatedAt: Date
  language: AdminLanguage
}

export interface CreateVocabWordInput {
  slug: string
  term: string
  translation: string
  phonetic?: string
  partOfSpeech?: string
  gender?: string
  definition?: string
  example?: string
  exampleTranslation?: string
  audioUrl?: string
  imageUrl?: string
  level: CEFRLevel
  difficulty: Difficulty
  tags: string[]
  languageId: number
}

// Post Types
export interface AdminPost {
  id: string
  userId: number
  content: string
  language?: string
  tags: string[]
  shares: number
  createdAt: Date
  updatedAt: Date
  user: AdminUser
}

export interface CreatePostInput {
  userId: number
  content: string
  language?: string
  tags: string[]
}

// Analytics Types
export interface AdminAnalytics {
  totalUsers: number
  activeUsers: number
  totalLanguages: number
  totalStories: number
  totalGrammarTopics: number
  totalVocabWords: number
  totalPosts: number
  recentActivity: AdminActivity[]
}

export interface AdminActivity {
  id: string
  type: 'USER_CREATED' | 'STORY_CREATED' | 'GRAMMAR_CREATED' | 'VOCAB_CREATED' | 'POST_CREATED'
  entityId: string
  userId: number
  userName: string
  timestamp: Date
  details: Record<string, any>
}

// Pagination Types
export interface PaginationParams {
  page?: number
  limit?: number
  search?: string
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  limit: number
  totalPages: number
}