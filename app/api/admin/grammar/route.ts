import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { z } from "zod";

// Schema for creating/updating a grammar topic
const GrammarSchema = z.object({
  id: z.string().optional(),
  slug: z.string().min(1, "Slug is required"),
  title: z.string().min(1, "Title is required"),
  shortDesc: z.string().min(1, "Short description is required"),
  fullDesc: z.string().min(1, "Full description is required"),
  level: z.enum(["A1", "A2", "B1", "B2", "C1", "C2"]),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]),
  tags: z.array(z.string()).default([]),
  relatedTopics: z.array(z.string()).default([]),
  examples: z.array(z.object({
    sentence: z.string().min(1, "Sentence is required"),
    translation: z.string().min(1, "Translation is required"),
    explanation: z.string().optional(),
  })).default([]),
  tips: z.array(z.object({
    tip: z.string().min(1, "Tip is required"),
  })).default([]),
  quizzes: z.array(z.object({
    title: z.string().min(1, "Quiz title is required"),
    description: z.string().optional(),
    questions: z.array(z.object({
      question: z.string().min(1, "Question is required"),
      options: z.array(z.string()).min(2, "At least 2 options required"),
      answer: z.string().min(1, "Answer is required"),
      explanation: z.string().optional(),
      difficulty: z.enum(["EASY", "MEDIUM", "HARD"]).optional(),
      timeLimit: z.number().optional(),
    })).min(1, "At least one question required"),
  })).default([]),
  languageId: z.number(),
});

// GET /api/admin/grammar
export async function GET() {
  try {
    const topics = await prisma.grammarTopic.findMany({
      select: {
        id: true,
        slug: true,
        title: true,
        level: true,
        difficulty: true,
        languageId: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(topics);
  } catch (error) {
    // console.loglogloglogerror("Failed to fetch grammar topics:", error);
    return NextResponse.json({ error: "Failed to fetch grammar topics" }, { status: 500 });
  }
}

// POST /api/admin/grammar
export async function POST(req: Request) {
  const isAdmin = await requireAdmin();
  if (!isAdmin) return NextResponse.json({ error: "Unauthorized" }, { status: 403 });

  try {
    const body = await req.json();
    const validated = GrammarSchema.parse(body);

    const topic = await prisma.grammarTopic.create({
      data: validated,
    });

    return NextResponse.json(topic, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    // console.loglogloglogerror("Failed to create grammar topic:", error);
    return NextResponse.json({ error: "Failed to create grammar topic" }, { status: 500 });
  }
}

// DELETE /api/admin/grammar?id=...
export async function DELETE(req: Request) {
  const isAdmin = await requireAdmin();
  if (!isAdmin) return NextResponse.json({ error: "Unauthorized" }, { status: 403 });

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Grammar Topic ID is required" }, { status: 400 });

    await prisma.grammarTopic.delete({ where: { id } });

    return NextResponse.json({ message: "Grammar topic deleted successfully" });
  } catch (error) {
    // console.loglogloglogerror("Failed to delete grammar topic:", error);
    return NextResponse.json({ error: "Failed to delete grammar topic" }, { status: 500 });
  }
}
