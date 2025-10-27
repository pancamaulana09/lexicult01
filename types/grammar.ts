export interface GrammarTopic {
  id: string
  slug: string
  title: string
  shortDesc: string
  level: string
  difficulty: string
  xpEarned: number
  completed: boolean
}

export interface GrammarTopicDetail extends GrammarTopic {
  fullDesc: string
  examples: Example[]
  tips: Tip[]
  hasQuiz: boolean
  userProgress?: GrammarProgress
}

export interface Example {
  id: string
  sentence: string
  translation: string
  audioUrl?: string
}

export interface Tip {
  id: string
  tip: string
}

export interface GrammarQuiz {
  id: string
  title: string
  questions: GrammarQuestion[]
  userProgress?: GrammarQuizProgress
}

export interface GrammarQuestion {
  id: string
  order: number
  question: string
  options: string[]
  hint?: string
  timeLimit?: number
  difficulty?: string
}

export interface GrammarProgress {
  xpEarned: number
  completed: boolean
  attempts: number
  strength?: number
}

export interface GrammarQuizProgress {
  score: number
  completed: boolean
  xpEarned: number
  attempts: number
}

export interface UserAnswer {
  questionId: string
  answer: string
}