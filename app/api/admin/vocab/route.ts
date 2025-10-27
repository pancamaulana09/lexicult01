// src/app/api/admin/vocab/route.ts
import { NextResponse } from "next/server";
import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { z } from "zod";

const VocabSchema = z.object({
  term: z.string().min(1, "Term is required"),
  slug: z.string().min(1, "Slug is required"),
  translation: z.string().min(1, "Translation is required"),
  phonetic: z.string().optional(),
  partOfSpeech: z.string().optional(),
  gender: z.string().optional(),
  definition: z.string().optional(),
  example: z.string().optional(),
  exampleTranslation: z.string().optional(),
  audioUrl: z.string().optional(),
  imageUrl: z.string().optional(),
  level: z.enum(["A1", "A2", "B1", "B2", "C1", "C2"]),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]),
  tags: z.array(z.string()).default([]),
  languageId: z.number(),
});

export async function GET() {
  try {
    const words = await prisma.vocabWord.findMany({
      select: {
        id: true,
        slug: true,
        term: true,
        translation: true,
        level: true,
        difficulty: true,
        languageId: true,
        createdAt: true,
      },
    });
    return NextResponse.json(words);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch vocab" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const isAdmin = await requireAdmin();
  if (!isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const validated = VocabSchema.parse(body);

    const word = await prisma.vocabWord.create({
      data: validated,
    });

    return NextResponse.json(word, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    // console.loglogloglogerror(error);
    return NextResponse.json({ error: "Failed to create vocab word" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const isAdmin = await requireAdmin();
  if (!isAdmin) return NextResponse.json({ error: "Unauthorized" }, { status: 403 });

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Vocab word ID is required" }, { status: 400 });

    await prisma.vocabWord.delete({ where: { id } });
    return NextResponse.json({ message: "Vocab word deleted successfully" });
  } catch (error) {
    // console.loglogloglogerror("Failed to delete vocab word:", error);
    return NextResponse.json({ error: "Failed to delete vocab word" }, { status: 500 });
  }
}