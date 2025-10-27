// app/api/grammar/quiz/[topicId]/route.ts
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

interface RouteParams {
  params: {
    topicId: string;
  };
}

export async function GET(request: Request, { params }: RouteParams) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { topicId } = params;

    // Validate topicId format
    if (!topicId || typeof topicId !== 'string') {
      return NextResponse.json({ error: "Invalid topic ID" }, { status: 400 });
    }

    // Get user
    const dbUser = await prisma.user.findUnique({
      where: { clerkId },
      select: { id: true }
    });

    if (!dbUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Get grammar topic to verify it exists
    const topic = await prisma.grammarTopic.findUnique({
      where: { id: topicId },
      select: {
        id: true,
        title: true,
        languageId: true
      }
    });

    if (!topic) {
      return NextResponse.json({ error: "Grammar topic not found" }, { status: 404 });
    }

    // Get quizzes for the topic
    const quizzes = await prisma.grammarQuiz.findMany({
      where: { topicId },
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
          select: { questions: true }
        }
      },
      orderBy: { createdAt: 'asc' }
    });

    // Transform quizzes for frontend
    const transformedQuizzes = quizzes.map(quiz => ({
      id: quiz.id,
      title: quiz.title,
      description: quiz.description,
      type: quiz.type,
      questionsCount: quiz._count.questions,
      progress: quiz.progress[0] || null
    }));

    return NextResponse.json({
      topicId,
      topicTitle: topic.title,
      quizzes: transformedQuizzes
    });
  } catch (error) {
    console.error("Error fetching grammar quizzes:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}