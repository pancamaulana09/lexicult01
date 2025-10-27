import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import prisma from '@/lib/prisma';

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

    // Get story
    const story = await prisma.story.findUnique({
      where: { slug },
      select: { id: true }
    });

    if (!story) {
      return NextResponse.json({ error: 'Story not found' }, { status: 404 });
    }

    // Check if like exists
    const existingLike = await prisma.storyLike.findUnique({
      where: {
        userId_storyId: {
          userId,
          storyId: story.id
        }
      }
    });

    if (existingLike) {
      // Remove like
      await prisma.storyLike.delete({
        where: {
          userId_storyId: {
            userId,
            storyId: story.id
          }
        }
      });

      return NextResponse.json({
        success: true,
        liked: false,
        message: 'Like removed'
      });
    } else {
      // Create like
      const like = await prisma.storyLike.create({
        data: {
          userId,
          storyId: story.id
        }
      });

      return NextResponse.json({
        success: true,
        liked: true,
        like,
        message: 'Like added'
      });
    }

  } catch (error) {
    console.error('Error toggling like:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}