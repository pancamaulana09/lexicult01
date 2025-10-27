import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { PrismaClient } from '@/lib/generated/prisma';

const prisma = new PrismaClient();

export async function POST(
  request: NextRequest,
  { params }: { params: { slug: string } }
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
    const { slug } = params;

    // Validate slug
    if (!slug || typeof slug !== 'string') {
      return NextResponse.json({ error: 'Invalid story slug' }, { status: 400 });
    }

    const body = await request.json();
    const { completed, score, xpEarned, correctCount, incorrectCount } = body;

    // Validate input
    if (completed !== undefined && typeof completed !== 'boolean') {
      return NextResponse.json({ error: 'Invalid completed value' }, { status: 400 });
    }
    if (score !== undefined && (typeof score !== 'number' || score < 0 || score > 100)) {
      return NextResponse.json({ error: 'Invalid score value' }, { status: 400 });
    }
    if (xpEarned !== undefined && (typeof xpEarned !== 'number' || xpEarned < 0)) {
      return NextResponse.json({ error: 'Invalid XP value' }, { status: 400 });
    }
    if (correctCount !== undefined && (typeof correctCount !== 'number' || correctCount < 0)) {
      return NextResponse.json({ error: 'Invalid correct count' }, { status: 400 });
    }
    if (incorrectCount !== undefined && (typeof incorrectCount !== 'number' || incorrectCount < 0)) {
      return NextResponse.json({ error: 'Invalid incorrect count' }, { status: 400 });
    }

    // Get story
    const story = await prisma.story.findUnique({
      where: { slug },
      select: { id: true, title: true }
    });

    if (!story) {
      return NextResponse.json({ error: 'Story not found' }, { status: 404 });
    }

    // Update or create progress
    const progress = await prisma.storyProgress.upsert({
      where: {
        userId_storyId: {
          userId,
          storyId: story.id
        }
      },
      update: {
        completed: completed ?? false,
        attempts: {
          increment: 1
        },
        score: score ?? undefined,
        xpEarned: xpEarned ?? undefined,
        correctCount: correctCount ?? undefined,
        incorrectCount: incorrectCount ?? undefined,
        completedAt: completed ? new Date() : undefined
      },
      create: {
        userId,
        storyId: story.id,
        completed: completed ?? false,
        attempts: 1,
        score: score ?? 0,
        xpEarned: xpEarned ?? 0,
        correctCount: correctCount ?? 0,
        incorrectCount: incorrectCount ?? 0,
        completedAt: completed ? new Date() : undefined
      },
      select: {
        id: true,
        completed: true,
        attempts: true,
        score: true,
        xpEarned: true,
        correctCount: true,
        incorrectCount: true,
        completedAt: true,
        updatedAt: true
      }
    });

    // Update user XP if completed and XP earned
    if (completed && xpEarned && xpEarned > 0) {
      await prisma.user.update({
        where: { id: userId },
        data: {
          totalXp: {
            increment: xpEarned
          }
        }
      });
    }

    return NextResponse.json({
      success: true,
      progress,
      message: 'Progress updated successfully'
    });

  } catch (error) {
    console.error('Error updating progress:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}