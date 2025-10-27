// app/api/admin/route.ts
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';

export async function GET(request: Request) {
  try {
    const isAdmin = await requireAdmin();
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const [users, stories, grammar, vocab, posts] = await Promise.all([
      prisma.user.findMany({
        select: {
          id: true,
          name: true,
          email: true,
          totalXp: true,
          role: true,
          createdAt: true,
        },
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),
      prisma.story.findMany({
        select: {
          id: true,
          title: true,
          level: true,
          languageId: true,
          createdAt: true,
        },
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),
      prisma.grammarTopic.findMany({
        select: {
          id: true,
          title: true,
          level: true,
          languageId: true,
          createdAt: true,
        },
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),
      prisma.vocabWord.findMany({
        select: {
          id: true,
          term: true,
          level: true,
          languageId: true,
          createdAt: true,
        },
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),
      prisma.post.findMany({
        select: {
          id: true,
          content: true,
          createdAt: true,
          user: {
            select: {
              name: true,
              imageUrl: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),
    ]);

    // Calculate analytics
    const now = new Date();
    const startOfDay = new Date(now);
    startOfDay.setHours(0, 0, 0, 0);
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const fourteenDaysAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const [
      totalUsers,
      activeToday,
      newThisWeek,
      totalStories,
      totalGrammar,
      totalVocab,
      totalPosts,
      dailyActiveUsers,
      weeklyActiveUsers,
      monthlyActiveUsers,
      previousWeekUsers,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({
        where: {
          createdAt: {
            gte: startOfDay,
          },
        },
      }),
      prisma.user.count({
        where: {
          createdAt: {
            gte: sevenDaysAgo,
          },
        },
      }),
      prisma.story.count(),
      prisma.grammarTopic.count(),
      prisma.vocabWord.count(),
      prisma.post.count(),
      prisma.user.count({
        where: {
          updatedAt: {
            gte: startOfDay,
          },
        },
      }),
      prisma.user.count({
        where: {
          updatedAt: {
            gte: sevenDaysAgo,
          },
        },
      }),
      prisma.user.count({
        where: {
          updatedAt: {
            gte: thirtyDaysAgo,
          },
        },
      }),
      prisma.user.count({
        where: {
          createdAt: {
            gte: fourteenDaysAgo,
            lt: sevenDaysAgo,
          },
        },
      }),
    ]);

    // Calculate growth rate
    const growthRate = previousWeekUsers > 0
      ? ((newThisWeek - previousWeekUsers) / previousWeekUsers) * 100
      : newThisWeek > 0 ? 100 : 0;

    // Get user growth data for chart (PostgreSQL specific query)
    let userGrowthData: Array<{
      date: string;
      newUsers: number;
      activeUsers: number;
    }> = [];

    try {
      // Check if PostgreSQL and use generate_series, otherwise use SQLite approach
      if (process.env.DATABASE_URL?.includes('postgresql')) {
        userGrowthData = await prisma.$queryRaw<Array<{
          date: Date;
          newUsers: number;
          activeUsers: number;
        }>>`
          WITH date_range AS (
            SELECT generate_series(
              CURRENT_DATE - INTERVAL '30 days',
              CURRENT_DATE,
              '1 day'::interval
            )::date AS date
          )
          SELECT 
            dr.date,
            COALESCE(u.new_users, 0) as "newUsers",
            COALESCE(a.active_users, 0) as "activeUsers"
          FROM date_range dr
          LEFT JOIN (
            SELECT 
              "createdAt"::date as date,
              COUNT(*) as new_users
            FROM "User" 
            WHERE "createdAt" >= CURRENT_DATE - INTERVAL '30 days'
            GROUP BY "createdAt"::date
          ) u ON dr.date = u.date
          LEFT JOIN (
            SELECT 
              "updatedAt"::date as date,
              COUNT(DISTINCT id) as active_users
            FROM "User"
            WHERE "updatedAt" >= CURRENT_DATE - INTERVAL '30 days'
            GROUP BY "updatedAt"::date
          ) a ON dr.date = a.date
          ORDER BY dr.date
        ` as any; // Type assertion to handle Prisma raw query types
      } else {
        // Fallback for SQLite or other databases
        const dateRange = [];
        for (let i = 30; i >= 0; i--) {
          const date = new Date();
          date.setDate(date.getDate() - i);
          dateRange.push(date.toISOString().split('T')[0]);
        }

        userGrowthData = await Promise.all(dateRange.map(async (date) => {
          const [newUsers, activeUsers] = await Promise.all([
            prisma.user.count({
              where: {
                createdAt: {
                  gte: new Date(`${date}T00:00:00Z`),
                  lt: new Date(`${date}T23:59:59Z`),
                },
              },
            }),
            prisma.user.count({
              where: {
                updatedAt: {
                  gte: new Date(`${date}T00:00:00Z`),
                  lt: new Date(`${date}T23:59:59Z`),
                },
              },
            }),
          ]);
          return {
            date,
            newUsers,
            activeUsers,
          };
        }));
      }
    } catch (queryError) {
      // console.logloglogwarn('User growth data query failed, using fallback:', queryError);
      // Fallback implementation
      const dateRange = [];
      for (let i = 30; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        dateRange.push(date.toISOString().split('T')[0]);
      }
      userGrowthData = dateRange.map(date => ({
        date,
        newUsers: 0,
        activeUsers: 0,
      }));
    }

    // Content distribution
    const contentDistribution = [
      { type: 'Stories', count: totalStories, color: '#3B82F6' },
      { type: 'Grammar', count: totalGrammar, color: '#10B981' },
      { type: 'Vocabulary', count: totalVocab, color: '#F59E0B' },
      { type: 'Posts', count: totalPosts, color: '#8B5CF6' },
    ];

    const analytics = {
      users: {
        total: totalUsers,
        activeToday,
        newThisWeek,
        growthRate: Math.round(growthRate * 100) / 100,
      },
      content: {
        stories: totalStories,
        grammarTopics: totalGrammar,
        vocabWords: totalVocab,
        posts: totalPosts,
      },
      engagement: {
        dailyActiveUsers,
        weeklyActiveUsers,
        monthlyActiveUsers,
        avgSessionTime: 15.5, // Mock data
      },
      performance: {
        apiResponseTime: 120, // Mock data
        databaseLoad: 45, // Mock data
        cacheHitRate: 89, // Mock data
      },
    };

    return NextResponse.json({
      analytics,
      userGrowthData: userGrowthData.map(d => ({
        date: d.date,
        newUsers: Number(d.newUsers),
        activeUsers: Number(d.activeUsers),
      })),
      contentDistribution,
      recentUsers: users,
      recentContent: {
        stories,
        grammar,
        vocab,
        posts,
      },
    });

  } catch (error) {
    // console.logloglogerror('Admin analytics error:', error);
    if (error instanceof Error && error.message.includes('Unauthorized')) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 }
    );
  }
}