// app/api/grammar/[slug]/route.ts
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

interface RouteParams {
  params: {
    slug: string;
  };
}

export async function GET(request: Request, { params }: RouteParams) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { slug } = params;

    // Get user
    const dbUser = await prisma.user.findUnique({
      where: { clerkId },
      select: { id: true }
    });

    if (!dbUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Get grammar topic with full details
    const topic = await prisma.grammarTopic.findUnique({
      where: { slug },
      include: {
        language: {
          select: {
            id: true,
            code: true,
            name: true
          }
        },
        examples: {
          orderBy: { id: 'asc' }
        },
        tips: {
          orderBy: { id: 'asc' }
        },
        quizzes: {
          include: {
            _count: {
              select: { questions: true }
            }
          }
        },
        progress: {
          where: { userId: dbUser.id },
          select: {
            score: true,
            completed: true,
            attempts: true,
            xpEarned: true,
            completedAt: true,
            lastReviewedAt: true,
            nextReviewAt: true
          }
        },
        _count: {
          select: {
            examples: true,
            tips: true,
            quizzes: true
          }
        }
      }
    });

    if (!topic) {
      return NextResponse.json({ error: "Grammar topic not found" }, { status: 404 });
    }

    // Transform data for frontend
    const transformedTopic = {
      id: topic.id,
      slug: topic.slug,
      title: topic.title,
      shortDesc: topic.shortDesc,
      fullDesc: topic.fullDesc,
      level: topic.level,
      difficulty: topic.difficulty,
      category: topic.category,
      tags: topic.tags,
      relatedTopics: topic.relatedTopics,
      language: topic.language,
      examples: topic.examples,
      tips: topic.tips.map(tip => tip.tip),
      quizzes: topic.quizzes.map(quiz => ({
        id: quiz.id,
        title: quiz.title,
        description: quiz.description,
        type: quiz.type,
        questionsCount: quiz._count.questions
      })),
      progress: topic.progress[0] || null,
      stats: {
        examplesCount: topic._count.examples,
        tipsCount: topic._count.tips,
        quizzesCount: topic._count.quizzes
      }
    };

    return NextResponse.json(transformedTopic);
  } catch (error) {
    console.error("Error fetching grammar topic:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}