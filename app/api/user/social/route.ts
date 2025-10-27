// app/api/user/social/route.ts
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const dbUser = await prisma.user.findUnique({
      where: { clerkId },
      select: { id: true },
    });

    if (!dbUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const [followersCount, followingCount, recentFollowers, recentFollowing] = await Promise.all([
      prisma.userFollow.count({
        where: { followingId: dbUser.id },
      }),
      prisma.userFollow.count({
        where: { followerId: dbUser.id },
      }),
      // Get recent followers
      prisma.userFollow.findMany({
        where: { followingId: dbUser.id },
        include: {
          follower: {
            select: {
              id: true,
              displayName: true,
              imageUrl: true,
              totalXp: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),
      // Get recent following
      prisma.userFollow.findMany({
        where: { followerId: dbUser.id },
        include: {
          following: {
            select: {
              id: true,
              displayName: true,
              imageUrl: true,
              totalXp: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),
    ]);

    return NextResponse.json({
      stats: {
        followers: followersCount,
        following: followingCount,
      },
      recentFollowers: recentFollowers.map(f => f.follower),
      recentFollowing: recentFollowing.map(f => f.following),
    });
  } catch (error) {
    // console.loglogloglogerror("Error fetching social stats:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
