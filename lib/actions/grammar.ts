'use server'

import { prisma } from '../prisma'
import { calculateXp } from '../xpCalculator'
import { calculateNextReview } from '../srs'
// Enums are defined in the schema, using string literals for now
type CEFRLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2'
type Difficulty = 'EASY' | 'MEDIUM' | 'HARD'

// Types for grammar actions
export interface GrammarTopicWithProgress {
  id: string
  slug: string
  title: string
  shortDesc: string
  level: CEFRLevel
  difficulty: Difficulty
  category?: string
  tags: string[]
  xpEarned: number
  completed: boolean
  attempts: number
  strength?: number
  lastReviewedAt?: Date
  nextReviewAt?: Date
}

export interface UserGrammarStats {
  totalXp: number
  totalStreak: number
  longestStreak: number
  completedTopics: number
  totalTopics: number
  currentLevel: CEFRLevel
}

export interface QuizQuestion {
  id: string
  order: number
  question: string
  options: string[]
  hint?: string
  explanation?: string
  timeLimit?: number
  difficulty?: Difficulty
}

export interface QuizSubmissionResult {
  score: number
  totalQuestions: number
  xpEarned: number
  correctAnswers: number
  completed: boolean
  answers: {
    questionId: string
    correct: boolean
    answer: string
    correctAnswer: string
  }[]
}

export interface TopicExamplesAndTips {
  examples: {
    id: string
    sentence: string
    translation: string
    type?: string
    audioUrl?: string
    explanation?: string
  }[]
  tips: {
    id: string
    tip: string
  }[]
}

/**
 * Fetch grammar topics with user progress for a specific language
 */
export async function fetchGrammarTopicsWithProgress(
  userId: number,
  languageId: number
): Promise<GrammarTopicWithProgress[]> {
  try {
    const topics = await prisma.grammarTopic.findMany({
      where: { languageId },
      include: {
        progress: {
          where: { userId },
          select: {
            score: true,
            completed: true,
            attempts: true,
            xpEarned: true,
            lastReviewedAt: true,
            nextReviewAt: true,
            strength: true,
          },
        },
      },
      orderBy: [
        { level: 'asc' },
        { difficulty: 'asc' },
        { title: 'asc' },
      ],
    })

    return topics.map((topic) => ({
      id: topic.id,
      slug: topic.slug,
      title: topic.title,
      shortDesc: topic.shortDesc,
      level: topic.level,
      difficulty: topic.difficulty,
      category: topic.category || undefined,
      tags: topic.tags,
      xpEarned: topic.progress[0]?.xpEarned || 0,
      completed: topic.progress[0]?.completed || false,
      attempts: topic.progress[0]?.attempts || 0,
      strength: topic.progress[0]?.strength || undefined,
      lastReviewedAt: topic.progress[0]?.lastReviewedAt || undefined,
      nextReviewAt: topic.progress[0]?.nextReviewAt || undefined,
    }))
  } catch (error) {
    console.error('Error fetching grammar topics with progress:', error)
    throw new Error('Failed to fetch grammar topics')
  }
}

/**
 * Fetch user grammar statistics
 */
export async function fetchUserGrammarStats(
  userId: number,
  languageId: number
): Promise<UserGrammarStats> {
  try {
    const [userLanguage, progressStats] = await Promise.all([
      prisma.userLanguage.findUnique({
        where: { userId_languageId: { userId, languageId } },
        select: {
          xp: true,
          level: true,
          streak: true,
          longestStreak: true,
        },
      }),
      prisma.grammarProgress.aggregate({
        where: { userId },
        _count: { completed: true },
      }),
    ])

    const totalTopics = await prisma.grammarTopic.count({
      where: { languageId },
    })

    if (!userLanguage) {
      throw new Error('User language not found')
    }

    return {
      totalXp: userLanguage.xp,
      totalStreak: userLanguage.streak,
      longestStreak: userLanguage.longestStreak,
      completedTopics: progressStats._count.completed,
      totalTopics,
      currentLevel: userLanguage.level,
    }
  } catch (error) {
    console.error('Error fetching user grammar stats:', error)
    throw new Error('Failed to fetch grammar stats')
  }
}

/**
 * Fetch quiz questions for a specific topic
 */
export async function fetchQuizQuestions(topicId: string): Promise<QuizQuestion[]> {
  try {
    const quiz = await prisma.grammarQuiz.findFirst({
      where: { topicId },
      include: {
        questions: {
          orderBy: { order: 'asc' },
          select: {
            id: true,
            order: true,
            question: true,
            options: true,
            hint: true,
            explanation: true,
            timeLimit: true,
            difficulty: true,
          },
        },
      },
    })

    if (!quiz) {
      throw new Error('Quiz not found for this topic')
    }

    return quiz.questions.map((q) => ({
      id: q.id,
      order: q.order,
      question: q.question,
      options: q.options,
      hint: q.hint || undefined,
      explanation: q.explanation || undefined,
      timeLimit: q.timeLimit || undefined,
      difficulty: q.difficulty || undefined,
    }))
  } catch (error) {
    console.error('Error fetching quiz questions:', error)
    throw new Error('Failed to fetch quiz questions')
  }
}

/**
 * Submit quiz answers and update progress
 */
export async function submitQuizAnswers(
  userId: number,
  quizId: string,
  answers: { questionId: string; answer: string }[]
): Promise<QuizSubmissionResult> {
  try {
    const quiz = await prisma.grammarQuiz.findUnique({
      where: { id: quizId },
      include: {
        questions: true,
        topic: {
          select: {
            id: true,
            difficulty: true,
          },
        },
      },
    })

    if (!quiz) {
      throw new Error('Quiz not found')
    }

    // Validate answers
    const questionMap = new Map(quiz.questions.map((q) => [q.id, q]))
    const validatedAnswers = answers.map((answer) => {
      const question = questionMap.get(answer.questionId)
      if (!question) {
        throw new Error(`Question ${answer.questionId} not found in quiz`)
      }
      return {
        questionId: answer.questionId,
        answer: answer.answer,
        correct: (question as any).answer === answer.answer,
        correctAnswer: (question as any).answer,
      }
    })

    const correctAnswers = validatedAnswers.filter((a) => a.correct).length
    const totalQuestions = quiz.questions.length
    const score = Math.round((correctAnswers / totalQuestions) * 100)

    // Calculate XP based on performance and difficulty
    const baseXp = calculateXp(score >= 80 ? 3 : score >= 60 ? 2 : 1, quiz.topic.difficulty)
    const xpEarned = Math.round(baseXp * (correctAnswers / totalQuestions))

    // Update or create quiz progress
    await prisma.grammarQuizProgress.upsert({
      where: {
        userId_quizId: { userId, quizId },
      },
      update: {
        score,
        completed: true,
        xpEarned,
        attempts: { increment: 1 },
        updatedAt: new Date(),
      },
      create: {
        userId,
        quizId,
        score,
        completed: true,
        xpEarned,
        attempts: 1,
      },
    })

    // Update grammar progress
    const existingProgress = await prisma.grammarProgress.findUnique({
      where: {
        userId_grammarId: { userId, grammarId: quiz.topicId },
      },
    })

    const newXpEarned = (existingProgress?.xpEarned || 0) + xpEarned
    const isCompleted = score >= 60 // Consider completed if score is 60% or higher

    await prisma.grammarProgress.upsert({
      where: {
        userId_grammarId: { userId, grammarId: quiz.topicId },
      },
      update: {
        score: Math.max(existingProgress?.score || 0, score),
        completed: existingProgress?.completed || isCompleted,
        attempts: { increment: 1 },
        xpEarned: newXpEarned,
        completedAt: isCompleted && !existingProgress?.completedAt ? new Date() : existingProgress?.completedAt,
        updatedAt: new Date(),
      },
      create: {
        userId,
        grammarId: quiz.topicId,
        score,
        completed: isCompleted,
        attempts: 1,
        xpEarned,
        completedAt: isCompleted ? new Date() : undefined,
      },
    })

    // Update user XP and streak
    await prisma.userLanguage.update({
      where: { userId_languageId: { userId, languageId: quiz.topic.languageId } },
      data: {
        xp: { increment: xpEarned },
        updatedAt: new Date(),
      },
    })

    await prisma.user.update({
      where: { id: userId },
      data: {
        totalXp: { increment: xpEarned },
        updatedAt: new Date(),
      },
    })

    // Log attempts
    await prisma.grammarAttemptLog.createMany({
      data: validatedAnswers.map((answer) => ({
        userId,
        questionId: answer.questionId,
        correct: answer.correct,
        answer: answer.answer,
      })),
    })

    return {
      score,
      totalQuestions,
      xpEarned,
      correctAnswers,
      completed: isCompleted,
      answers: validatedAnswers,
    }
  } catch (error) {
    console.error('Error submitting quiz answers:', error)
    throw new Error('Failed to submit quiz answers')
  }
}

/**
 * Fetch examples and tips for a topic
 */
export async function fetchTopicExamplesAndTips(topicId: string): Promise<TopicExamplesAndTips> {
  try {
    const topic = await prisma.grammarTopic.findUnique({
      where: { id: topicId },
      include: {
        examples: {
          select: {
            id: true,
            sentence: true,
            translation: true,
            type: true,
            audioUrl: true,
            explanation: true,
          },
        },
        tips: {
          select: {
            id: true,
            tip: true,
          },
        },
      },
    })

    if (!topic) {
      throw new Error('Topic not found')
    }

    return {
      examples: topic.examples.map((example) => ({
        id: example.id,
        sentence: example.sentence,
        translation: example.translation,
        type: example.type || undefined,
        audioUrl: example.audioUrl || undefined,
        explanation: example.explanation || undefined,
      })),
      tips: topic.tips.map((tip) => ({
        id: tip.id,
        tip: tip.tip,
      })),
    }
  } catch (error) {
    console.error('Error fetching topic examples and tips:', error)
    throw new Error('Failed to fetch topic examples and tips')
  }
}