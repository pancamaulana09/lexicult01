import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { PrismaClient } from '@/lib/generated/prisma';

const prisma = new PrismaClient();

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

    // Validate slug
    if (!slug || typeof slug !== 'string') {
      return NextResponse.json({ error: 'Invalid story slug' }, { status: 400 });
    }

    // Get story
    const story = await prisma.story.findUnique({
      where: { slug },
      select: { id: true, title: true }
    });

    if (!story) {
      return NextResponse.json({ error: 'Story not found' }, { status: 404 });
    }

    // Check if bookmark exists
    const existingBookmark = await prisma.storyBookmark.findUnique({
      where: {
        userId_storyId: {
          userId,
          storyId: story.id
        }
      }
    });

    if (existingBookmark) {
      // Remove bookmark
      await prisma.storyBookmark.delete({
        where: {
          userId_storyId: {
            userId,
            storyId: story.id
          }
        }
      });

      return NextResponse.json({
        success: true,
        bookmarked: false,
        message: 'Bookmark removed successfully'
      });
    } else {
      // Create bookmark
      const bookmark = await prisma.storyBookmark.create({
        data: {
          userId,
          storyId: story.id
        },
        select: {
          id: true,
          bookmarkPosition: true,
          audioTime: true,
          createdAt: true
        }
      });

      return NextResponse.json({
        success: true,
        bookmarked: true,
        bookmark,
        message: 'Bookmark added successfully'
      });
    }

  } catch (error) {
    console.error('Error toggling bookmark:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PATCH(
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

    // Validate slug
    if (!slug || typeof slug !== 'string') {
      return NextResponse.json({ error: 'Invalid story slug' }, { status: 400 });
    }

    const body = await request.json();
    const { bookmarkPosition, audioTime } = body;

    // Validate input
    if (bookmarkPosition !== undefined && (typeof bookmarkPosition !== 'number' || bookmarkPosition < 0)) {
      return NextResponse.json({ error: 'Invalid bookmark position' }, { status: 400 });
    }
    if (audioTime !== undefined && (typeof audioTime !== 'number' || audioTime < 0)) {
      return NextResponse.json({ error: 'Invalid audio time' }, { status: 400 });
    }

    // Get story
    const story = await prisma.story.findUnique({
      where: { slug },
      select: { id: true, title: true }
    });

    if (!story) {
      return NextResponse.json({ error: 'Story not found' }, { status: 404 });
    }

    // Update or create bookmark
    const bookmark = await prisma.storyBookmark.upsert({
      where: {
        userId_storyId: {
          userId,
          storyId: story.id
        }
      },
      update: {
        bookmarkPosition: bookmarkPosition ?? 0,
        audioTime: audioTime ?? 0
      },
      create: {
        userId,
        storyId: story.id,
        bookmarkPosition: bookmarkPosition ?? 0,
        audioTime: audioTime ?? 0
      },
      select: {
        id: true,
        bookmarkPosition: true,
        audioTime: true,
        updatedAt: true
      }
    });

    return NextResponse.json({
      success: true,
      bookmark,
      message: 'Bookmark updated successfully'
    });

  } catch (error) {
    console.error('Error updating bookmark:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}