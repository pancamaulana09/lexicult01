// src/app/api/admin/stories/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  await requireAdmin();
  const id = awaitedParams.id;
  await prisma.story.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  await requireAdmin();
  const id = awaitedParams.id;
  const body = await req.json();
  const allowed = (({ title, description, content, translation, level, difficulty, tags, audioUrl, imageUrl }) => ({ title, description, content, translation, level, difficulty, tags, audioUrl, imageUrl }))(body);

  const updated = await prisma.story.update({ where: { id }, data: allowed });
  return NextResponse.json(updated);
}
