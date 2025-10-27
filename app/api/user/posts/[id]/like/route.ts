// app/api/posts/[id]/like/route.ts
import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import prisma from '@/lib/prisma';
import { wsManager } from '@/lib/websocket';

// POST /api/posts/[id]/like - Like a post
export async function POST(request: Request, { params }: { params: { id: string } }) {
  // Await the params in Next.js 15+
  const awaitedParams = await params;

  try {
    const { userId } = await auth();
  
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
      select: { id: true },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Use the awaited params
    const post = await prisma.post.findUnique({
      where: { id: awaitedParams.id },
      select: { id: true, userId: true },
    });

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    const existingLike = await prisma.postLike.findUnique({
      where: {
        userId_postId: {
          userId: user.id,
          postId: awaitedParams.id, // Use awaited params
        },
      },
    });

    if (existingLike) {
      return NextResponse.json({ error: 'Already liked' }, { status: 400 });
    }

    // Create like - No transaction needed since we're only creating the like
    // The like count will be calculated dynamically when fetching posts
    await prisma.postLike.create({
      data: {
        postId: awaitedParams.id, // Use awaited params
        userId: user.id,
      },
    });

    // Get updated like count dynamically
    const likeCount = await prisma.postLike.count({
      where: { postId: awaitedParams.id }, // Use awaited params
    });

    if (post.userId !== user.id) {
      try {
        const notification = await prisma.realtimeNotification.create({
          data: {
            userId: post.userId,
            type: 'LIKE_ADDED',
            entityId: awaitedParams.id, // Use awaited params
            payload: {
              type: 'LIKE_ADDED',
              actorId: user.id,
              targetUserId: post.userId,
              postId: awaitedParams.id, // Use awaited params
            },
          },
        });

        // Send real-time notification via WebSocket
        wsManager.sendNotification(post.userId, 'LIKE_ADDED', {
          id: notification.id,
          type: 'LIKE_ADDED',
          title: 'New Like',
          description: `${user.displayName} liked your post`,
          actionUrl: `/posts/${awaitedParams.id}`,
          createdAt: notification.createdAt,
        });
      } catch (notificationError) {
        console.error('Failed to create notification:', notificationError);
      }
    }

    return NextResponse.json({ 
      likeCount, 
      liked: true,
      message: 'Post liked successfully'
    });
  } catch (error) {
    console.error('Like post error:', error);
    if (error instanceof Error && (error as any).code === 'P2025') {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }
    return NextResponse.json({ error: 'Failed to like post' }, { status: 500 });
  }
}

// DELETE /api/posts/[id]/like - Unlike a post
export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  // Await the params in Next.js 15+
  const awaitedParams = await params;

  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
      select: { id: true },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const post = await prisma.post.findUnique({
      where: { id: awaitedParams.id }, // Use awaited params
      select: { id: true },
    });

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    const existingLike = await prisma.postLike.findUnique({
      where: {
        userId_postId: {
          userId: user.id,
          postId: awaitedParams.id, // Use awaited params
        },
      },
    });

    if (!existingLike) {
      return NextResponse.json({ error: 'Not liked yet' }, { status: 400 });
    }

    // Delete like - No transaction needed since we're only deleting the like
    // The like count will be calculated dynamically when fetching posts
    await prisma.postLike.delete({
      where: {
        userId_postId: {
          userId: user.id,
          postId: awaitedParams.id, // Use awaited params
        },
      },
    });

    // Get updated like count dynamically
    const likeCount = await prisma.postLike.count({
      where: { postId: awaitedParams.id }, // Use awaited params
    });

    return NextResponse.json({ 
      likeCount, 
      liked: false,
      message: 'Post unliked successfully'
    });
  } catch (error) {
    console.error('Unlike post error:', error);
    if (error instanceof Error && (error as any).code === 'P2025') {
      return NextResponse.json({ error: 'Post or like not found' }, { status: 404 });
    }
    return NextResponse.json({ error: 'Failed to unlike post' }, { status: 500 });
  }
}