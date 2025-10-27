// app/api/grammar/examples/[topicId]/route.ts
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

    // Get grammar topic to verify it exists and user has access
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

    // Get examples and tips for the topic
    const [examples, tips] = await Promise.all([
      prisma.example.findMany({
        where: { grammarId: topicId },
        orderBy: { id: 'asc' }
      }),
      prisma.tip.findMany({
        where: { grammarId: topicId },
        orderBy: { id: 'asc' },
        select: { tip: true }
      })
    ]);

    // Transform tips to simple strings
    const transformedTips = tips.map(tip => tip.tip);

    return NextResponse.json({
      topicId,
      topicTitle: topic.title,
      examples,
      tips: transformedTips
    });
  } catch (error) {
    console.error("Error fetching grammar examples:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}