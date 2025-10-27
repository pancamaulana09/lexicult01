import prisma from '@/lib/prisma'
import { calculateQuizXP } from '@/utils/xpCalculator'

// Type definitions
export interface GrammarTopicWithProgress {
  id: string
  slug: string
  title: string
  shortDesc: string
  level: string
  difficulty: string
  category?: string
  tags: string[]
  xpEarned: number
  completed: boolean
  attempts: number
  stats: {
    examplesCount: number
    tipsCount: number
    quizzesCount: number
  }
}

export interface GrammarTopicDetail {
  id: string
  slug: string
  title: string
  shortDesc: string
  description?: string
  level: string
  difficulty: string
  category?: string
  tags: string[]
  userProgress: any | null
  hasQuiz: boolean
  examples: any[]
  tips: any[]
  quizzes: any[]
}

export interface UserGrammarStats {
  overview: {
    totalTopics: number
    completedTopics: number
    topicCompletionRate: number
    totalQuizzes: number
    completedQuizzes: number
    quizCompletionRate: number
    totalAttempts: number
    correctAttempts: number
    accuracy: number
    totalXpEarned: number
  }
  distribution: {
    byDifficulty: Record<string, number>
    completedCount: number
  }
  recentActivity: any[]
  languageId: number
}

export interface TopicExamplesAndTips {
  topicId: string
  topicTitle: string
  examples: any[]
  tips: string[]
}

export interface QuizForTopic {
  id: string
  title: string
  description?: string
  type: string
  questionsCount: number
  progress: any | null
  questions?: any[]
}

/**
 * Fetch grammar topics with user progress for a specific language
 */
export async function getGrammarTopicsWithProgress(
  userId: number | null,
  languageId: number
): Promise<GrammarTopicWithProgress[]> {
  try {
    const topics = await prisma.grammarTopic.findMany({
      where: { languageId: Number(languageId) },
      include: {
        progress: userId
          ? { where: { userId: Number(userId) } }
          : false,
        _count: {
          select: {
            examples: true,
            tips: true,
            quizzes: true
          }
        }
      },
      orderBy: [
        { level: 'asc' },
        { difficulty: 'asc' },
        { title: 'asc' }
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
      xpEarned: topic.progress?.[0]?.xpEarned || 0,
      completed: topic.progress?.[0]?.completed || false,
      attempts: topic.progress?.[0]?.attempts || 0,
      stats: {
        examplesCount: topic._count.examples,
        tipsCount: topic._count.tips,
        quizzesCount: topic._count.quizzes
      }
    }))
  } catch (error) {
    console.error('Error fetching grammar topics with progress:', error)
    throw new Error('Failed to fetch grammar topics')
  }
}

/**
 * Get detailed topic by slug
 */
export async function getGrammarTopicBySlug(
  slug: string,
  userId: number | null
): Promise<GrammarTopicDetail | null> {
  try {
    const topic = await prisma.grammarTopic.findUnique({
      where: { slug },
      include: {
        examples: true,
        tips: true,
        quizzes: true,
        progress: userId ? { where: { userId: Number(userId) } } : false,
      },
    })

    if (!topic) return null

    return {
      id: topic.id,
      slug: topic.slug,
      title: topic.title,
      shortDesc: topic.shortDesc,
      description: topic.description || undefined,
      level: topic.level,
      difficulty: topic.difficulty,
      category: topic.category || undefined,
      tags: topic.tags,
      userProgress: topic.progress?.[0] || null,
      hasQuiz: topic.quizzes.length > 0,
      examples: topic.examples,
      tips: topic.tips,
      quizzes: topic.quizzes
    }
  } catch (error) {
    console.error('Error fetching grammar topic by slug:', error)
    throw new Error('Failed to fetch grammar topic')
  }
}

/**
 * Get quiz questions for a topic
 */
export async function getQuizForTopic(
  topicId: number | string,
  userId: number | null
): Promise<QuizForTopic | null> {
  try {
    const quiz = await prisma.grammarQuiz.findFirst({
      where: { topicId: Number(topicId) },
      include: {
        questions: { orderBy: { order: 'asc' } },
        progress: userId ? { where: { userId: Number(userId) } } : false,
        _count: {
          select: { questions: true }
        }
      },
    })

    if (!quiz) return null

    return {
      id: quiz.id,
      title: quiz.title,
      description: quiz.description || undefined,
      type: quiz.type,
      questionsCount: quiz._count.questions,
      progress: quiz.progress?.[0] || null,
      questions: quiz.questions
    }
  } catch (error) {
    console.error('Error fetching quiz for topic:', error)
    throw new Error('Failed to fetch quiz for topic')
  }
}

/**
 * Handle quiz submission with XP calculation
 */
export async function submitQuizAnswers(
  userId: number,
  quizId: number | string,
  answers: { questionId: number | string; answer: string }[],
): Promise<{
  score: number
  total: number
  xpEarned: number
  success: boolean
  topicCompleted?: boolean
}> {
  try {
    const quiz = await prisma.grammarQuiz.findUnique({
      where: { id: Number(quizId) },
      include: { questions: true, topic: true },
    })

    if (!quiz) throw new Error('Quiz not found')

    // Validate that all questions have answers
    const questionIds = quiz.questions.map(q => q.id)
    const providedAnswerIds = answers.map(a => Number(a.questionId))

    if (questionIds.length !== providedAnswerIds.length ||
        !questionIds.every(id => providedAnswerIds.includes(id))) {
      throw new Error('All questions must be answered')
    }

    let correctAnswers = 0
    const attemptLogs: {
      userId: number
      questionId: number
      correct: boolean
      answer: string
    }[] = []

    for (const answer of answers) {
      const question = quiz.questions.find((q) => q.id === Number(answer.questionId))
      if (question) {
        const correct = question.answer === answer.answer
        if (correct) correctAnswers++
        attemptLogs.push({
          userId: Number(userId),
          questionId: Number(answer.questionId),
          correct,
          answer: answer.answer,
        })
      }
    }

    const score = Math.round((correctAnswers / quiz.questions.length) * 100)
    const xpEarned = calculateQuizXP(quiz.questions, answers, 0)

    // Use transaction for data consistency
    const result = await prisma.$transaction(async (tx) => {
      // Update quiz progress
      const existingQuizProgress = await tx.grammarQuizProgress.findUnique({
        where: { userId_quizId: { userId: Number(userId), quizId: Number(quizId) } }
      })

      let quizProgress
      if (existingQuizProgress) {
        quizProgress = await tx.grammarQuizProgress.update({
          where: { userId_quizId: { userId: Number(userId), quizId: Number(quizId) } },
          data: {
            score: Math.max(existingQuizProgress.score, score),
            completed: true,
            attempts: existingQuizProgress.attempts + 1,
            xpEarned: existingQuizProgress.xpEarned + xpEarned,
            completedAt: new Date(),
          },
        })
      } else {
        quizProgress = await tx.grammarQuizProgress.create({
          data: {
            userId: Number(userId),
            quizId: Number(quizId),
            score,
            completed: true,
            attempts: 1,
            xpEarned,
            completedAt: new Date(),
          },
        })
      }

      // Update grammar progress
      const existingGrammarProgress = await tx.grammarProgress.findUnique({
        where: { userId_grammarId: { userId: Number(userId), grammarId: Number(quiz.topicId) } }
      })

      if (existingGrammarProgress) {
        await tx.grammarProgress.update({
          where: { userId_grammarId: { userId: Number(userId), grammarId: Number(quiz.topicId) } },
          data: {
            xpEarned: { increment: xpEarned },
            attempts: { increment: 1 },
            lastReviewedAt: new Date(),
            strength: { increment: 0.1 },
            score: Math.max(existingGrammarProgress.score, score),
          },
        })
      } else {
        await tx.grammarProgress.create({
          data: {
            userId: Number(userId),
            grammarId: Number(quiz.topicId),
            xpEarned,
            attempts: 1,
            lastReviewedAt: new Date(),
            strength: 0.5,
            score,
          },
        })
      }

      // Update user language XP
      await tx.userLanguage.updateMany({
        where: { userId: Number(userId), languageId: Number(quiz.topic.languageId) },
        data: { xp: { increment: xpEarned } },
      })

      // Update total XP user
      await tx.user.update({
        where: { id: Number(userId) },
        data: { totalXp: { increment: xpEarned } },
      })

      // Insert attempt logs
      await tx.grammarAttemptLog.createMany({
        data: attemptLogs,
      })

      // Check if all quizzes for the topic are completed
      const totalQuizzes = await tx.grammarQuiz.count({
        where: { topicId: quiz.topicId }
      })

      const completedQuizzes = await tx.grammarQuizProgress.count({
        where: {
          userId: Number(userId),
          quiz: { topicId: quiz.topicId },
          completed: true
        }
      })

      // If all quizzes completed, mark topic as completed
      let topicCompleted = false
      if (totalQuizzes === completedQuizzes) {
        const existingTopicProgress = await tx.grammarProgress.findUnique({
          where: {
            userId_grammarId: {
              userId: Number(userId),
              grammarId: quiz.topicId
            }
          }
        })

        if (!existingTopicProgress?.completed) {
          await tx.grammarProgress.update({
            where: {
              userId_grammarId: {
                userId: Number(userId),
                grammarId: quiz.topicId
              }
            },
            data: {
              completed: true,
              completedAt: new Date()
            }
          })
          topicCompleted = true
        }
      }

      return { quizProgress, topicCompleted }
    })

    return {
      score: correctAnswers,
      total: quiz.questions.length,
      xpEarned,
      success: true,
      topicCompleted: result.topicCompleted
    }
    } catch (error) {
      console.error('Error submitting quiz answers:', error)
      throw error
    }
  }
  
  /**
   * Calculate user statistics for grammar
   */
  export async function getUserGrammarStats(
    userId: number,
    languageId: number
  ): Promise<UserGrammarStats> {
    try {
      // Get grammar statistics
      const [
        totalTopics,
        completedTopics,
        totalQuizzes,
        completedQuizzes,
        totalAttempts,
        correctAttempts,
        totalXpEarned,
        recentActivity
      ] = await Promise.all([
        // Total grammar topics for this language
        prisma.grammarTopic.count({
          where: { languageId }
        }),
  
        // Completed topics
        prisma.grammarProgress.count({
          where: {
            userId,
            grammar: { languageId },
            completed: true
          }
        }),
  
        // Total quizzes for this language
        prisma.grammarQuiz.count({
          where: {
            topic: { languageId }
          }
        }),
  
        // Completed quizzes
        prisma.grammarQuizProgress.count({
          where: {
            userId,
            quiz: { topic: { languageId } },
            completed: true
          }
        }),
  
        // Total quiz attempts
        prisma.grammarAttemptLog.count({
          where: {
            userId,
            question: {
              quiz: { topic: { languageId } }
            }
          }
        }),
  
        // Correct quiz attempts
        prisma.grammarAttemptLog.count({
          where: {
            userId,
            correct: true,
            question: {
              quiz: { topic: { languageId } }
            }
          }
        }),
  
        // Total XP earned from grammar
        prisma.grammarProgress.aggregate({
          where: {
            userId,
            grammar: { languageId }
          },
          _sum: { xpEarned: true }
        }),
  
        // Recent grammar activity (last 30 days)
        prisma.grammarAttemptLog.findMany({
          where: {
            userId,
            question: {
              quiz: { topic: { languageId } }
            },
            createdAt: {
              gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
            }
          },
          include: {
            question: {
              include: {
                quiz: {
                  include: {
                    topic: {
                      select: { title: true, slug: true }
                    }
                  }
                }
              }
            }
          },
          orderBy: { createdAt: 'desc' },
          take: 10
        })
      ])
  
      // Calculate accuracy
      const accuracy = totalAttempts > 0 ? (correctAttempts / totalAttempts) * 100 : 0
  
      // Calculate completion rates
      const topicCompletionRate = totalTopics > 0 ? (completedTopics / totalTopics) * 100 : 0
      const quizCompletionRate = totalQuizzes > 0 ? (completedQuizzes / totalQuizzes) * 100 : 0
  
      // Get level distribution
      const levelStats = await prisma.grammarProgress.groupBy({
        by: ['grammarId'],
        where: {
          userId,
          grammar: { languageId },
          completed: true
        },
        _count: { grammarId: true }
      })
  
      // Get difficulty distribution
      const difficultyStats = await prisma.grammarProgress.findMany({
        where: {
          userId,
          grammar: { languageId },
          completed: true
        },
        include: {
          grammar: {
            select: { difficulty: true }
          }
        }
      })
  
      const difficultyCount = difficultyStats.reduce((acc: Record<string, number>, progress: any) => {
        acc[progress.grammar.difficulty] = (acc[progress.grammar.difficulty] || 0) + 1
        return acc
      }, {} as Record<string, number>)
  
      // Transform recent activity
      const transformedActivity = recentActivity.map((attempt: any) => ({
        id: attempt.id,
        topicTitle: attempt.question.quiz.topic.title,
        topicSlug: attempt.question.quiz.topic.slug,
        question: attempt.question.question,
        correct: attempt.correct,
        createdAt: attempt.createdAt
      }))
  
      const stats: UserGrammarStats = {
        overview: {
          totalTopics,
          completedTopics,
          topicCompletionRate: Math.round(topicCompletionRate),
          totalQuizzes,
          completedQuizzes,
          quizCompletionRate: Math.round(quizCompletionRate),
          totalAttempts,
          correctAttempts,
          accuracy: Math.round(accuracy),
          totalXpEarned: totalXpEarned._sum.xpEarned || 0
        },
        distribution: {
          byDifficulty: difficultyCount,
          completedCount: levelStats.length
        },
        recentActivity: transformedActivity,
        languageId
      }
  
      return stats
    } catch (error) {
      console.error('Error fetching user grammar stats:', error)
      throw new Error('Failed to fetch grammar stats')
    }
  }
  
  /**
   * Get examples and tips for a topic
   */
  export async function getTopicExamplesAndTips(
    topicId: string
  ): Promise<TopicExamplesAndTips> {
    try {
      // Get grammar topic to verify it exists
      const topic = await prisma.grammarTopic.findUnique({
        where: { id: topicId },
        select: {
          id: true,
          title: true
        }
      })
  
      if (!topic) {
        throw new Error('Grammar topic not found')
      }
  
      // Get examples and tips for the topic
      const [examples, tips] = await Promise.all([
        prisma.example.findMany({
          where: { grammarId: topicId },
          orderBy: { id: 'asc' }
        }),
        prisma.tip.findMany({
          where: { grammarId: topicId },
          orderBy: { id: 'asc' },
          select: { tip: true }
        })
      ])
  
      // Transform tips to simple strings
      const transformedTips = tips.map((tip: any) => tip.tip)
  
      return {
        topicId,
        topicTitle: topic.title,
        examples,
        tips: transformedTips
      }
    } catch (error) {
      console.error('Error fetching topic examples and tips:', error)
      throw new Error('Failed to fetch topic examples and tips')
    }
  }
