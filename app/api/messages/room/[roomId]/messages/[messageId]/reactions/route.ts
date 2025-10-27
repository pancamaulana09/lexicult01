// app/api/messages/room/[roomId]/messages/[messageId]/reactions/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ roomId: string; messageId: string }> }
) {
  const { userId } = getAuth(request);

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { roomId, messageId } = await params;
    const { emoji } = await request.json();

    if (!emoji || typeof emoji !== 'string') {
      return NextResponse.json({ error: "Emoji is required" }, { status: 400 });
    }

    // Get current user
    const currentUser = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (!currentUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Verify user is a participant in the room
    const participant = await prisma.chatParticipant.findFirst({
      where: {
        roomId: roomId,
        userId: currentUser.id,
      },
    });

    if (!participant) {
      return NextResponse.json({ error: "Access denied: not a participant" }, { status: 403 });
    }

    // For now, we'll just return success since we're not storing reactions in DB yet
    // In a real implementation, you'd create a MessageReaction model and store them

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("❌ Error adding reaction:", error);
    return NextResponse.json({ error: "Failed to add reaction" }, { status: 500 });
  }
}