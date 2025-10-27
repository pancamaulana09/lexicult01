// app/api/user/stats/route.ts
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
      select: {
        totalXp: true,
        totalStreak: true,
        longestStreak: true,
        studyTime: true,
        dailyGoal: true,
        languages: {
          select: {
            level: true,
            xp: true,
            streak: true,
            longestStreak: true,
            studyTime: true,
            isPrimary: true,
            language: {
              select: {
                code: true,
                name: true,
              },
            },
          },
        },
        _count: {
          select: {
            posts: true,
            postLikes: true,
            postComments: true,
            followers: true,
            following: true,
          },
        },
      },
    });

    if (!dbUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Calculate primary language stats
    const primaryLanguage = dbUser.languages.find((lang) => lang.isPrimary);
    const primaryLevel = primaryLanguage?.level || "A1";
    const primaryXp = primaryLanguage?.xp || 0;

    // Calculate engagement score
    const engagementScore = Math.min(
      (dbUser._count.posts * 10 +
       dbUser._count.postLikes * 2 +
       dbUser._count.postComments * 3 +
       dbUser._count.followers * 5) / 100,
      100
    );

    return NextResponse.json({
      overview: {
        totalXp: dbUser.totalXp,
        totalStreak: dbUser.totalStreak,
        longestStreak: dbUser.longestStreak,
        studyTime: dbUser.studyTime,
        dailyGoal: dbUser.dailyGoal,
        level: primaryLevel,
        primaryLanguageXp: primaryXp,
      },
      languages: dbUser.languages.map(lang => ({
        code: lang.language.code,
        name: lang.language.name,
        level: lang.level,
        xp: lang.xp,
        streak: lang.streak,
        longestStreak: lang.longestStreak,
        studyTime: lang.studyTime,
        isPrimary: lang.isPrimary,
      })),
      engagement: {
        postsCount: dbUser._count.posts,
        likesReceived: dbUser._count.postLikes,
        commentsReceived: dbUser._count.postComments,
        followersCount: dbUser._count.followers,
        followingCount: dbUser._count.following,
        engagementScore: Math.round(engagementScore),
      },
    });
  } catch (error) {
    // console.loglogloglogerror("Error fetching user stats:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
