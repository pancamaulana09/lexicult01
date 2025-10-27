// src/app/api/admin/stories/route.ts
import { NextResponse, NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { StorySchema } from "@/types/admin";
import { ZodError } from "zod";

// ==========================================
// GET /api/admin/stories
// ==========================================
export async function GET() {
  try {
    const stories = await prisma.story.findMany({
      select: {
        id: true,
        slug: true,
        title: true,
        description: true,
        level: true,
        difficulty: true,
        languageId: true,
        audioUrl: true,
        imageUrl: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(stories);
  } catch (error) {
    // console.loglogloglogerror("Failed to fetch stories:", error);
    return NextResponse.json(
      { error: "Failed to fetch stories" },
      { status: 500 }
    );
  }
}

// ==========================================
// POST /api/admin/stories
// ==========================================
export async function POST(req: Request) {
  const isAdmin = await requireAdmin();
  if (!isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const validated = StorySchema.parse(body);

    const story = await prisma.story.create({
      data: {
        ...validated,
        tags: validated.tags || [],
        quizzes: {
          create:
            validated.quizzes?.map((q) => ({
              ...q,
              options: q.options || [],
              explanation: q.explanation || "",
              difficulty: q.difficulty || "MEDIUM",
            })) || [],
        },
        vocabLinks: {
          create:
            validated.vocabLinks?.map((vl) => ({
              vocab: { connect: { id: vl.vocabId } },
            })) || [],
        },
        grammarLinks: {
          create:
            validated.grammarLinks?.map((gl) => ({
              grammar: { connect: { id: gl.grammarId } },
              ...(gl.questionId
                ? { question: { connect: { id: gl.questionId } } }
                : {}),
            })) || [],
        },
      },
      include: {
        quizzes: true,
        vocabLinks: true,
        grammarLinks: true,
        language: true,
      },
    });

    return NextResponse.json(story, { status: 201 });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    // console.loglogloglogerror("Failed to create story:", error);
    return NextResponse.json({ error: "Failed to create story" }, { status: 500 });
  }
}

// ==========================================
// DELETE /api/admin/stories?id=...
// ==========================================
export async function DELETE(req: NextRequest) {
  const isAdmin = await requireAdmin();
  if (!isAdmin)
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id)
      return NextResponse.json(
        { error: "Story ID is required" },
        { status: 400 }
      );

    await prisma.story.delete({ where: { id } });

    return NextResponse.json({ message: "Story deleted successfully" });
  } catch (error) {
    // console.loglogloglogerror("Failed to delete story:", error);
    return NextResponse.json(
      { error: "Failed to delete story" },
      { status: 500 }
    );
  }
}
