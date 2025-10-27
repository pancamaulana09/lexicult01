// app/api/messages/rooms/[roomId]/participants/[userId]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ roomId: string; userId: string }> }
) {
  const { userId: clerkId } = getAuth(request);

  if (!clerkId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { roomId, userId: targetUserIdStr } = await params;
    const targetUserId = parseInt(targetUserIdStr);

    if (isNaN(targetUserId)) {
      return NextResponse.json({ error: "Invalid user ID" }, { status: 400 });
    }

    // Get current user
    const currentUser = await prisma.user.findUnique({
      where: { clerkId },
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

    // Cannot remove yourself (use leave endpoint instead)
    if (currentUser.id === targetUserId) {
      return NextResponse.json({ error: "Use leave endpoint to remove yourself" }, { status: 400 });
    }

    // Remove user from room
    await prisma.chatParticipant.delete({
      where: {
        roomId_userId: {
          roomId: roomId,
          userId: targetUserId,
        },
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("❌ Error removing participant:", error);
    return NextResponse.json({ error: "Failed to remove participant" }, { status: 500 });
  }
}