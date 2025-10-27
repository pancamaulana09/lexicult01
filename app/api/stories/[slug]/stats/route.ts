import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const { slug } = params;

    // Get story
    const story = await prisma.story.findUnique({
      where: { slug },
      select: { id: true }
    });

    if (!story) {
      return NextResponse.json({ error: 'Story not found' }, { status: 404 });
    }

    // Get stats
    const [viewCount, likeCount, bookmarkCount] = await Promise.all([
      prisma.storyProgress.count({
        where: { storyId: story.id }
      }),
      prisma.storyLike.count({
        where: { storyId: story.id }
      }),
      prisma.storyBookmark.count({
        where: { storyId: story.id }
      })
    ]);

    return NextResponse.json({
      views: viewCount,
      likes: likeCount,
      bookmarks: bookmarkCount
    });

  } catch (error) {
    console.error('Error fetching story stats:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}