// app/api/messages/rooms/[roomId]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ roomId: string }> }
) {
  const { userId } = getAuth(request);

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { roomId } = await params;
    const { name } = await request.json();

    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return NextResponse.json({ error: "Room name is required" }, { status: 400 });
    }

    // Get current user
    const currentUser = await prisma.user.findUnique({
      where: { clerkId: userId },
      select: { id: true },
    });

    if (!currentUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Verify user is a participant
    const participant = await prisma.chatParticipant.findFirst({
      where: {
        roomId: roomId,
        userId: currentUser.id,
      },
    });

    if (!participant) {
      return NextResponse.json({ error: "Access denied: not a participant" }, { status: 403 });
    }

    if (!participant) {
      return NextResponse.json({ error: "Access denied: not a participant" }, { status: 403 });
    }

    // Update room name
    const updatedRoom = await prisma.chatRoom.update({
      where: { id: roomId },
      data: { name: name.trim() },
      include: {
        participants: {
          include: {
            user: {
              select: {
                id: true,
                clerkId: true,
                email: true,
                name: true,
                imageUrl: true,
                displayName: true,
                bio: true,
                location: true,
              },
            },
          },
        },
      },
    });

    return NextResponse.json({ room: updatedRoom });
  } catch (error) {
    console.error("❌ Error updating room:", error);
    return NextResponse.json({ error: "Failed to update room" }, { status: 500 });
  }
}

export async function DELETE(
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

    // Verify user is a participant (for now, allow any participant to delete)
    const participant = await prisma.chatParticipant.findFirst({
      where: {
        roomId: roomId,
        userId: currentUser.id,
      },
    });

    if (!participant) {
      return NextResponse.json({ error: "Access denied: not a participant" }, { status: 403 });
    }

    // Delete room (cascade will handle participants and messages)
    await prisma.chatRoom.delete({
      where: { id: roomId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("❌ Error deleting room:", error);
    return NextResponse.json({ error: "Failed to delete room" }, { status: 500 });
  }
}