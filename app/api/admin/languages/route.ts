// src/app/api/admin/languages/route.ts
import { NextResponse } from "next/server";
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { z } from "zod";

const LanguageSchema = z.object({
  code: z.string().min(1, "Code is required"),
  name: z.string().min(1, "Name is required"),
});

export async function GET() {
  try {
    const languages = await prisma.language.findMany({
      select: {
        id: true,
        code: true,
        name: true,
        createdAt: true,
      },
    });
    return NextResponse.json(languages);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch languages" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const isAdmin = await requireAdmin();
  if (!isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const validated = LanguageSchema.parse(body);

    const language = await prisma.language.create({
      data: validated,
    });

    return NextResponse.json(language, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    // console.loglogloglogerror(error);
    return NextResponse.json({ error: "Failed to create language" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const isAdmin = await requireAdmin();
  if (!isAdmin) return NextResponse.json({ error: "Unauthorized" }, { status: 403 });

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Language ID is required" }, { status: 400 });

    await prisma.language.delete({ where: { id: Number(id) } });
    return NextResponse.json({ message: "Language deleted successfully" });
  } catch (error) {
    // console.loglogloglogerror("Failed to delete language:", error);
    return NextResponse.json({ error: "Failed to delete language" }, { status: 500 });
  }
}