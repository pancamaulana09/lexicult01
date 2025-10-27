// app/api/messages/room/[roomId]/messages/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ roomId: string }> }
) {
  const { userId } = getAuth(request);

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // Unwrap the params Promise
    const { roomId } = await params;

    // Get current user by Clerk ID
    const currentUser = await prisma.user.findUnique({
      where: { clerkId: userId },
      select: { id: true },
    });

    if (!currentUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Verify user is a participant in the chat room
    const participant = await prisma.chatParticipant.findFirst({
      where: {
        roomId: roomId,
        userId: currentUser.id,
      },
    });

    if (!participant) {
      return NextResponse.json({ error: "Access denied: not a participant" }, { status: 403 });
    }

    // Get messages for the room
    const messages = await prisma.message.findMany({
      where: { roomId: roomId },
      orderBy: { createdAt: "asc" },
      take: 50, // Limit for performance
      include: {
        sender: {
          select: {
            id: true,
            displayName: true,
            imageUrl: true,
          },
        },
      },
    });

    return NextResponse.json({ messages });
  } catch (error) {
    console.error("❌ Error fetching messages:", error);
    return NextResponse.json({ error: "Failed to fetch messages" }, { status: 500 });
  }
}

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
    const { content } = await request.json();

    if (!content || typeof content !== 'string' || content.trim().length === 0) {
      return NextResponse.json({ error: "Message content is required" }, { status: 400 });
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

    // Create message
    const message = await prisma.message.create({
      data: {
        roomId: roomId,
        senderId: currentUser.id,
        content: content.trim(),
      },
      include: {
        sender: {
          select: {
            id: true,
            displayName: true,
            imageUrl: true,
          },
        },
      },
    });

    // Update room's updatedAt
    await prisma.chatRoom.update({
      where: { id: roomId },
      data: { updatedAt: new Date() },
    });

    return NextResponse.json({ message });
  } catch (error) {
    console.error("❌ Error sending message:", error);
    return NextResponse.json({ error: "Failed to send message" }, { status: 500 });
  }
}