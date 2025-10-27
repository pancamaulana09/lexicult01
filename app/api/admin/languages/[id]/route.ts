// src/app/api/admin/languages/[id]/route.ts
import { NextResponse } from "next/server";
import  prisma  from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  const isAdmin = await requireAdmin();
  if (!isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  try {
    await prisma.language.delete({
      where: { id: Number(awaitedParams.id) },
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete language" }, { status: 500 });
  }
}