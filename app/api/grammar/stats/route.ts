// app/api/grammar/stats/route.ts
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const languageId = searchParams.get('languageId');

    // Get user with primary language
    const dbUser = await prisma.user.findUnique({
      where: { clerkId },
      select: {
        id: true,
        languages: {
          where: { isPrimary: true },
          select: { languageId: true }
        }
      }
    });

    if (!dbUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Use provided languageId or user's primary language
    const targetLanguageId = languageId ? parseInt(languageId) : dbUser.languages[0]?.languageId;

    if (!targetLanguageId) {
      return NextResponse.json({ error: "No language specified" }, { status: 400 });
    }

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
        where: { languageId: targetLanguageId }
      }),

      // Completed topics
      prisma.grammarProgress.count({
        where: {
          userId: dbUser.id,
          grammar: { languageId: targetLanguageId },
          completed: true
        }
      }),

      // Total quizzes for this language
      prisma.grammarQuiz.count({
        where: {
          topic: { languageId: targetLanguageId }
        }
      }),

      // Completed quizzes
      prisma.grammarQuizProgress.count({
        where: {
          userId: dbUser.id,
          quiz: { topic: { languageId: targetLanguageId } },
          completed: true
        }
      }),

      // Total quiz attempts
      prisma.grammarAttemptLog.count({
        where: {
          userId: dbUser.id,
          question: {
            quiz: { topic: { languageId: targetLanguageId } }
          }
        }
      }),

      // Correct quiz attempts
      prisma.grammarAttemptLog.count({
        where: {
          userId: dbUser.id,
          correct: true,
          question: {
            quiz: { topic: { languageId: targetLanguageId } }
          }
        }
      }),

      // Total XP earned from grammar
      prisma.grammarProgress.aggregate({
        where: {
          userId: dbUser.id,
          grammar: { languageId: targetLanguageId }
        },
        _sum: { xpEarned: true }
      }),

      // Recent grammar activity (last 30 days)
      prisma.grammarAttemptLog.findMany({
        where: {
          userId: dbUser.id,
          question: {
            quiz: { topic: { languageId: targetLanguageId } }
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
    ]);

    // Calculate accuracy
    const accuracy = totalAttempts > 0 ? (correctAttempts / totalAttempts) * 100 : 0;

    // Calculate completion rates
    const topicCompletionRate = totalTopics > 0 ? (completedTopics / totalTopics) * 100 : 0;
    const quizCompletionRate = totalQuizzes > 0 ? (completedQuizzes / totalQuizzes) * 100 : 0;

    // Get level distribution
    const levelStats = await prisma.grammarProgress.groupBy({
      by: ['grammarId'],
      where: {
        userId: dbUser.id,
        grammar: { languageId: targetLanguageId },
        completed: true
      },
      _count: { grammarId: true }
    });

    // Get difficulty distribution
    const difficultyStats = await prisma.grammarProgress.findMany({
      where: {
        userId: dbUser.id,
        grammar: { languageId: targetLanguageId },
        completed: true
      },
      include: {
        grammar: {
          select: { difficulty: true }
        }
      }
    });

    const difficultyCount = difficultyStats.reduce((acc, progress) => {
      acc[progress.grammar.difficulty] = (acc[progress.grammar.difficulty] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Transform recent activity
    const transformedActivity = recentActivity.map(attempt => ({
      id: attempt.id,
      topicTitle: attempt.question.quiz.topic.title,
      topicSlug: attempt.question.quiz.topic.slug,
      question: attempt.question.question,
      correct: attempt.correct,
      createdAt: attempt.createdAt
    }));

    const stats = {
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
      languageId: targetLanguageId
    };

    return NextResponse.json(stats);
  } catch (error) {
    console.error("Error fetching grammar stats:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}