// app/api/messages/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { userId } = getAuth(request);

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // Unwrap params Promise
    const resolvedParams = await params;
    const roomId = resolvedParams.id;

    // Validate that we have a room ID
    if (!roomId) {
      // console.loglogloglogerror("Room ID is missing from params:", resolvedParams);
      return NextResponse.json({ error: "Room ID is required" }, { status: 400 });
    }

    // Get current user by Clerk ID
    const currentUser = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (!currentUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Get chat room by ID
    const chatRoom = await prisma.chatRoom.findUnique({
      where: { id: roomId },
      include: {
        participants: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                displayName: true,
                imageUrl: true,
                username: true,
              },
            },
          },
        },
        messages: {
          orderBy: { createdAt: "desc" },
          take: 20,
        },
      },
    });

    if (!chatRoom) {
      return NextResponse.json(
        { error: "Chat room not found" },
        { status: 404 }
      );
    }

    // Verify user is a participant
    const isParticipant = chatRoom.participants.some(
      (participant) => participant.userId === currentUser.id
    );

    if (!isParticipant) {
      return NextResponse.json(
        { error: "Access denied: not a participant" },
        { status: 403 }
      );
    }

    return NextResponse.json({ chatRoom });
  } catch (error) {
    // console.loglogloglogerror("❌ Error fetching chat room:", error);
    return NextResponse.json(
      { error: "Failed to fetch chat room" },
      { status: 500 }
    );
  }
}

// POST /api/messages/[username] - Create a new chat room with user
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { userId } = getAuth(request);

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const resolvedParams = await params;
    const targetUsername = resolvedParams.id;

    // Get current user
    const currentUser = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (!currentUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Get target user
    const targetUser = await prisma.user.findUnique({
      where: { displayName: targetUsername },
    });

    if (!targetUser) {
      return NextResponse.json({ error: "Target user not found" }, { status: 404 });
    }

    if (targetUser.id === currentUser.id) {
      return NextResponse.json({ error: "Cannot create chat with yourself" }, { status: 400 });
    }

    // Check if room already exists
    const existingRoom = await prisma.chatParticipant.findFirst({
      where: {
        userId: currentUser.id,
        room: {
          participants: {
            some: {
              userId: targetUser.id
            }
          },
          isGroup: false
        }
      },
      include: {
        room: {
          include: {
            participants: {
              include: {
                user: {
                  select: {
                    id: true,
                    name: true,
                    displayName: true,
                    imageUrl: true,
                    username: true,
                  },
                },
              },
            },
            messages: {
              orderBy: { createdAt: "desc" },
              take: 20,
            },
          },
        },
      },
    });

    if (existingRoom) {
      return NextResponse.json({ chatRoom: existingRoom.room });
    }

    // Create new room
    const newRoom = await prisma.chatRoom.create({
      data: {
        isGroup: false,
        participants: {
          create: [
            { userId: currentUser.id },
            { userId: targetUser.id }
          ]
        }
      },
      include: {
        participants: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                displayName: true,
                imageUrl: true,
                username: true,
              },
            },
          },
        },
        messages: {
          orderBy: { createdAt: "desc" },
          take: 20,
        },
      },
    });

    return NextResponse.json({ chatRoom: newRoom });
  } catch (error) {
    // console.loglogloglogerror("❌ Error creating chat room:", error);
    return NextResponse.json(
      { error: "Failed to create chat room" },
      { status: 500 }
    );
  }
}