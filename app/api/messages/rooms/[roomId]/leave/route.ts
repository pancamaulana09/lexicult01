// app/api/messages/rooms/[roomId]/leave/route.ts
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

    // Get current user
    const currentUser = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (!currentUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (!currentUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Remove user from room
    await prisma.chatParticipant.delete({
      where: {
        roomId_userId: {
          roomId: roomId,
          userId: currentUser.id,
        },
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("❌ Error leaving room:", error);
    return NextResponse.json({ error: "Failed to leave room" }, { status: 500 });
  }
}