import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import prisma from '@/lib/prisma';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user from database
    const dbUser = await prisma.user.findUnique({
      where: { clerkId },
      select: { id: true }
    });

    if (!dbUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const userId = dbUser.id;
    const { slug } = await params;
    const body = await request.json();
    const { answers } = body; // answers should be an object like { quizId: answer }

    // Get story with quizzes
    const story = await prisma.story.findUnique({
      where: { slug },
      include: {
        quizzes: true,
        progress: {
          where: { userId },
          take: 1
        }
      }
    });

    if (!story) {
      return NextResponse.json({ error: 'Story not found' }, { status: 404 });
    }

    let correctCount = 0;
    let incorrectCount = 0;
    const totalQuestions = story.quizzes.length;
    const attemptLogs = [];

    // Process each answer
    for (const quiz of story.quizzes) {
      const userAnswer = answers[quiz.id];
      const isCorrect = userAnswer === quiz.answer;

      if (isCorrect) {
        correctCount++;
      } else {
        incorrectCount++;
      }

      // Create attempt log
      attemptLogs.push({
        userId,
        storyQuizId: quiz.id,
        correct: isCorrect,
        answer: userAnswer || ''
      });
    }

    // Calculate score (percentage)
    const score = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
    const xpEarned = correctCount * 10; // 10 XP per correct answer

    // Create attempt logs
    await prisma.storyAttemptLog.createMany({
      data: attemptLogs
    });

    // Update story progress
    const existingProgress = story.progress[0];
    let xpToAward = 0;

    if (existingProgress) {
      // Only award XP if not already gained for this story
      if (!existingProgress.xpGained && score >= 70) {
        xpToAward = xpEarned;
      }

      await prisma.storyProgress.update({
        where: {
          userId_storyId: {
            userId,
            storyId: story.id
          }
        },
        data: {
          score,
          xpEarned: { increment: xpToAward },
          correctCount: { increment: correctCount },
          incorrectCount: { increment: incorrectCount },
          attempts: { increment: 1 },
          completed: score >= 70, // Consider completed if score >= 70%
          completedAt: score >= 70 ? new Date() : undefined,
          updatedAt: new Date()
        }
      });
    } else {
      // First attempt - award XP if score >= 70
      if (score >= 70) {
        xpToAward = xpEarned;
      }

      await prisma.storyProgress.create({
        data: {
          userId,
          storyId: story.id,
          score,
          xpEarned: xpToAward,
          xpGained: score >= 70,
          correctCount,
          incorrectCount,
          attempts: 1,
          completed: score >= 70,
          completedAt: score >= 70 ? new Date() : undefined
        }
      });
    }

    // Update user XP if earned
    if (xpToAward > 0) {
      await prisma.user.update({
        where: { id: userId },
        data: {
          totalXp: { increment: xpToAward }
        }
      });
    }

    return NextResponse.json({
      success: true,
      score,
      xpEarned,
      correctCount,
      incorrectCount,
      totalQuestions,
      completed: score >= 70
    });

  } catch (error) {
    console.error('Error submitting story quiz:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}