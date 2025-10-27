// app/api/messages/rooms/[roomId]/participants/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ roomId: string }> }
) {
  const { userId } = getAuth(request);

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { roomId } = await params;
    const { userId: targetUserId } = await request.json();

    if (!targetUserId || typeof targetUserId !== 'number') {
      return NextResponse.json({ error: "Target user ID is required" }, { status: 400 });
    }

    // Get current user
    const currentUser = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (!currentUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Verify current user is a participant
    const currentParticipant = await prisma.chatParticipant.findFirst({
      where: {
        roomId: roomId,
        userId: currentUser.id,
      },
    });

    if (!currentParticipant) {
      return NextResponse.json({ error: "Access denied: not a participant" }, { status: 403 });
    }

    // Check if target user is already a participant
    const existingParticipant = await prisma.chatParticipant.findFirst({
      where: {
        roomId: roomId,
        userId: targetUserId,
      },
    });

    if (existingParticipant) {
      return NextResponse.json({ error: "User is already a participant" }, { status: 400 });
    }

    // Add user to room
    await prisma.chatParticipant.create({
      data: {
        roomId: roomId,
        userId: targetUserId,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("❌ Error adding participant:", error);
    return NextResponse.json({ error: "Failed to add participant" }, { status: 500 });
  }
}