// app/api/user/follow/[username]/route.ts
import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import prisma from '@/lib/prisma';
import { z } from 'zod';
import { wsManager } from '@/lib/websocket';

const FollowActionSchema = z.object({
  action: z.enum(['follow', 'unfollow']).optional().default('follow'),
});

export async function POST(
  request: Request,
  { params }: { params: { username: string } }
) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { action } = FollowActionSchema.parse(body);

    // Get current user
    const currentUser = await prisma.user.findUnique({
      where: { clerkId },
      select: { id: true, displayName: true },
    });

    if (!currentUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Get target user by username
    const targetUser = await prisma.user.findUnique({
      where: { displayName: awaitedParams.username },
      select: { id: true, displayName: true },
    });

    if (!targetUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    if (targetUser.id === currentUser.id) {
      return NextResponse.json({ error: 'Cannot follow yourself' }, { status: 400 });
    }

    const followKey = {
      followerId: currentUser.id,
      followingId: targetUser.id,
    };

    if (action === 'unfollow') {
      // Unfollow
      const existingFollow = await prisma.userFollow.findUnique({
        where: { followerId_followingId: followKey },
      });

      if (!existingFollow) {
        return NextResponse.json({ error: 'Not following this user' }, { status: 400 });
      }

      await prisma.userFollow.delete({
        where: { followerId_followingId: followKey },
      });

      return NextResponse.json({
        success: true,
        message: 'Unfollowed successfully',
        following: false,
      });
    } else {
      // Follow
      const existingFollow = await prisma.userFollow.findUnique({
        where: { followerId_followingId: followKey },
      });

      if (existingFollow) {
        return NextResponse.json({
          success: true,
          message: 'Already following',
          following: true,
        });
      }

      await prisma.userFollow.create({
        data: followKey,
      });

      // Create notification
      const notification = await prisma.realtimeNotification.create({
        data: {
          userId: targetUser.id,
          type: 'FOLLOWED',
          entityId: currentUser.id.toString(),
          payload: {
            type: 'FOLLOWED',
            followerId: currentUser.id,
            followerName: currentUser.displayName,
            followedId: targetUser.id,
            followedName: targetUser.displayName,
          },
        },
      });

      // Send real-time notification via WebSocket
      wsManager.sendNotification(targetUser.id, 'FOLLOWED', {
        id: notification.id,
        type: 'FOLLOWED',
        title: 'New Follower',
        description: `${currentUser.displayName} started following you`,
        actionUrl: `/profile/${currentUser.displayName}`,
        createdAt: notification.createdAt,
      });

      return NextResponse.json({
        success: true,
        message: 'Followed successfully',
        following: true,
      });
    }
  } catch (error) {
    // console.loglogloglogerror('Follow error:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: 'Failed to process follow request' }, { status: 500 });
  }
}

export async function GET(
  request: Request,
  { params }: { params: { username: string } }
) {
  try {
    const { userId: clerkId } = await auth();

    // Get target user
    const targetUser = await prisma.user.findUnique({
      where: { displayName: awaitedParams.username },
      select: { id: true },
    });

    if (!targetUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    let isFollowing = false;
    if (clerkId) {
      const currentUser = await prisma.user.findUnique({
        where: { clerkId },
        select: { id: true },
      });

      if (currentUser && currentUser.id !== targetUser.id) {
        const follow = await prisma.userFollow.findUnique({
          where: {
            followerId_followingId: {
              followerId: currentUser.id,
              followingId: targetUser.id,
            },
          },
        });
        isFollowing = !!follow;
      }
    }

    // Get follower/following counts
    const [followerCount, followingCount] = await Promise.all([
      prisma.userFollow.count({
        where: { followingId: targetUser.id },
      }),
      prisma.userFollow.count({
        where: { followerId: targetUser.id },
      }),
    ]);

    return NextResponse.json({
      isFollowing,
      followerCount,
      followingCount,
    });
  } catch (error) {
    // console.loglogloglogerror('Follow status error:', error);
    return NextResponse.json({ error: 'Failed to get follow status' }, { status: 500 });
  }
}