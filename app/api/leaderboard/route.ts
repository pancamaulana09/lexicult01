import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    // Get current date for filtering
    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    // Fetch top users globally
    const globalUsers = await prisma.user.findMany({
      take: 100,
      orderBy: { totalXp: 'desc' },
      include: {
        languages: {
          include: { language: true },
          where: { isPrimary: true }
        }
      }
    });

    // Fetch weekly leaders (users with progress in last week)
    const weeklyUsers = await prisma.user.findMany({
      where: {
        OR: [
          { grammarProgress: { some: { completedAt: { gte: oneWeekAgo } } } },
          { quizProgress: { some: { completedAt: { gte: oneWeekAgo } } } },
          { vocabProgress: { some: { lastReviewedAt: { gte: oneWeekAgo } } } },
          { storyProgress: { some: { completedAt: { gte: oneWeekAgo } } } }
        ]
      },
      take: 50,
      orderBy: { totalXp: 'desc' },
      include: {
        languages: {
          include: { language: true },
          where: { isPrimary: true }
        }
      }
    });

    // Fetch monthly leaders
    const monthlyUsers = await prisma.user.findMany({
      where: {
        OR: [
          { grammarProgress: { some: { completedAt: { gte: oneMonthAgo } } } },
          { quizProgress: { some: { completedAt: { gte: oneMonthAgo } } } },
          { vocabProgress: { some: { lastReviewedAt: { gte: oneMonthAgo } } } },
          { storyProgress: { some: { completedAt: { gte: oneMonthAgo } } } }
        ]
      },
      take: 50,
      orderBy: { totalXp: 'desc' },
      include: {
        languages: {
          include: { language: true },
          where: { isPrimary: true }
        }
      }
    });

    // Get leaderboard by language
    const languages = await prisma.language.findMany({
      include: {
        learners: {
          include: { user: true },
          orderBy: { xp: 'desc' },
          take: 20
        }
      }
    });

    const byLanguage: Record<string, any[]> = {};
    languages.forEach((lang: any) => {
      byLanguage[lang.name.toLowerCase()] = lang.learners.map((learner: any) => ({
        id: learner.user.id,
        displayName: learner.user.displayName,
        imageUrl: learner.user.imageUrl,
        totalXp: learner.user.totalXp,
        totalStreak: learner.user.totalStreak,
        longestStreak: learner.user.longestStreak,
        studyTime: learner.user.studyTime,
        level: learner.level,
        rank: 0, // Will be set by frontend
        languages: [{
          name: lang.name,
          xp: learner.xp,
          level: learner.level
        }],
        achievements: 0, // Could be calculated
        joinDate: learner.user.createdAt.toISOString()
      }));
    });

    // Transform data
    const transformUsers = (users: any[]) => users.map((user: any, index: number) => ({
      id: user.id,
      displayName: user.displayName,
      imageUrl: user.imageUrl,
      totalXp: user.totalXp,
      totalStreak: user.totalStreak,
      longestStreak: user.longestStreak,
      studyTime: user.studyTime,
      level: user.languages[0]?.level || 'A1',
      rank: index + 1,
      languages: user.languages.map((ul: any) => ({
        name: ul.language.name,
        xp: ul.xp,
        level: ul.level
      })),
      achievements: 0, // Simplified for now
      joinDate: user.createdAt.toISOString()
    }));

    const data = {
      global: transformUsers(globalUsers),
      weekly: transformUsers(weeklyUsers),
      monthly: transformUsers(monthlyUsers),
      byLanguage
    };

    return new Response(JSON.stringify(data), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    return new Response(JSON.stringify({
      error: 'Internal server error',
      message: process.env.NODE_ENV === 'development' ? (error as Error).message : 'Something went wrong'
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}