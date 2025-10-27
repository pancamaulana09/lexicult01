// app/api/grammar/topics/route.ts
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
    const level = searchParams.get('level');
    const difficulty = searchParams.get('difficulty');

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

    const where: any = {
      languageId: targetLanguageId
    };

    if (level) {
      where.level = level;
    }

    if (difficulty) {
      where.difficulty = difficulty;
    }

    // Get grammar topics with user progress
    const topics = await prisma.grammarTopic.findMany({
      where,
      include: {
        progress: {
          where: { userId: dbUser.id },
          select: {
            score: true,
            completed: true,
            attempts: true,
            xpEarned: true,
            completedAt: true
          }
        },
        _count: {
          select: {
            examples: true,
            tips: true,
            quizzes: true
          }
        }
      },
      orderBy: [
        { level: 'asc' },
        { difficulty: 'asc' },
        { title: 'asc' }
      ]
    });

    // Transform data for frontend
    const transformedTopics = topics.map(topic => ({
      id: topic.id,
      slug: topic.slug,
      title: topic.title,
      shortDesc: topic.shortDesc,
      level: topic.level,
      difficulty: topic.difficulty,
      category: topic.category,
      tags: topic.tags,
      progress: topic.progress[0] || null,
      stats: {
        examplesCount: topic._count.examples,
        tipsCount: topic._count.tips,
        quizzesCount: topic._count.quizzes
      }
    }));

    return NextResponse.json({
      topics: transformedTopics,
      languageId: targetLanguageId
    });
  } catch (error) {
    console.error("Error fetching grammar topics:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}