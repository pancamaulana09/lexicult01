import prisma from '@/lib/prisma'
import { AdminAnalytics, AdminActivity } from '@/lib/types/admin'

export class AdminAnalyticsService {
  static async getAnalytics(): Promise<AdminAnalytics> {
    const [
      totalUsers,
      activeUsers,
      totalLanguages,
      totalStories,
      totalGrammarTopics,
      totalVocabWords,
      totalPosts,
      recentActivity
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({
        where: {
          updatedAt: {
            gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // Last 30 days
          }
        }
      }),
      prisma.language.count(),
      prisma.story.count(),
      prisma.grammarTopic.count(),
      prisma.vocabWord.count(),
      prisma.post.count(),
      this.getRecentActivity()
    ])

    return {
      totalUsers,
      activeUsers,
      totalLanguages,
      totalStories,
      totalGrammarTopics,
      totalVocabWords,
      totalPosts,
      recentActivity
    }
  }

  static async getRecentActivity(limit = 10): Promise<AdminActivity[]> {
    // Get recent user creations
    const recentUsers = await prisma.user.findMany({
      take: Math.floor(limit / 3),
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        createdAt: true,
        name: true,
        displayName: true,
        email: true
      }
    })

    // Get recent story creations
    const recentStories = await prisma.story.findMany({
      take: Math.floor(limit / 3),
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        createdAt: true,
        title: true,
        language: {
          select: {
            name: true
          }
        }
      }
    })

    // Get recent grammar topic creations
    const recentGrammar = await prisma.grammarTopic.findMany({
      take: Math.floor(limit / 3),
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        createdAt: true,
        title: true,
        language: {
          select: {
            name: true
          }
        }
      }
    })

    // Combine and sort all activities
    const activities: AdminActivity[] = [
      ...recentUsers.map(user => ({
        id: user.id.toString(),
        type: 'USER_CREATED' as const,
        entityId: user.id.toString(),
        userId: 0, // System user for creations
        userName: 'System',
        timestamp: user.createdAt,
        details: {
          name: user.name || user.displayName,
          email: user.email
        }
      })),
      ...recentStories.map(story => ({
        id: story.id,
        type: 'STORY_CREATED' as const,
        entityId: story.id,
        userId: 0, // System user for creations
        userName: 'System',
        timestamp: story.createdAt,
        details: {
          title: story.title,
          language: story.language?.name
        }
      })),
      ...recentGrammar.map(grammar => ({
        id: grammar.id,
        type: 'GRAMMAR_CREATED' as const,
        entityId: grammar.id,
        userId: 0, // System user for creations
        userName: 'System',
        timestamp: grammar.createdAt,
        details: {
          title: grammar.title,
          language: grammar.language?.name
        }
      }))
    ]

    // Sort by timestamp (newest first)
    return activities
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit)
  }

  static async getGrowthData(days = 30) {
    const endDate = new Date()
    const startDate = new Date()
    startDate.setDate(endDate.getDate() - days)

    const dailyData = []
    for (let i = 0; i <= days; i++) {
      const date = new Date(startDate)
      date.setDate(startDate.getDate() + i)
      const nextDate = new Date(date)
      nextDate.setDate(date.getDate() + 1)

      const [users, stories, grammar, vocab, posts] = await Promise.all([
        prisma.user.count({
          where: {
            createdAt: {
              gte: date,
              lt: nextDate
            }
          }
        }),
        prisma.story.count({
          where: {
            createdAt: {
              gte: date,
              lt: nextDate
            }
          }
        }),
        prisma.grammarTopic.count({
          where: {
            createdAt: {
              gte: date,
              lt: nextDate
            }
          }
        }),
        prisma.vocabWord.count({
          where: {
            createdAt: {
              gte: date,
              lt: nextDate
            }
          }
        }),
        prisma.post.count({
          where: {
            createdAt: {
              gte: date,
              lt: nextDate
            }
          }
        })
      ])

      dailyData.push({
        date: date.toISOString().split('T')[0],
        users,
        stories,
        grammar,
        vocab,
        posts,
        total: users + stories + grammar + vocab + posts
      })
    }

    return dailyData
  }
}