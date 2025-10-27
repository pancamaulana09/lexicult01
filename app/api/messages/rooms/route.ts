// app/api/messages/rooms/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const { userId } = getAuth(request);

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // Get current user
    const currentUser = await prisma.user.findUnique({
      where: { clerkId: userId },
      select: { id: true },
    });

    if (!currentUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Get user rooms with participants
    const rooms = await prisma.chatRoom.findMany({
      where: {
        participants: {
          some: {
            userId: currentUser.id,
          },
        },
      },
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
      orderBy: {
        updatedAt: "desc",
      },
    });

    return NextResponse.json({ rooms });
  } catch (error) {
    console.error("❌ Error fetching rooms:", error);
    return NextResponse.json({ error: "Failed to fetch rooms" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const { userId } = getAuth(request);

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { name, isGroup, participantIds } = await request.json();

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

    // Create room
    const room = await prisma.chatRoom.create({
      data: {
        name: name.trim(),
        isGroup: isGroup || false,
      },
    });

    // Add current user as participant
    await prisma.chatParticipant.create({
      data: {
        roomId: room.id,
        userId: currentUser.id,
      },
    });

    // Add other participants if provided
    if (participantIds && Array.isArray(participantIds)) {
      for (const participantId of participantIds) {
        if (participantId !== currentUser.id) {
          await prisma.chatParticipant.create({
            data: {
              roomId: room.id,
              userId: participantId,
            },
          });
        }
      }
    }

    return NextResponse.json({ room });
  } catch (error) {
    console.error("❌ Error creating room:", error);
    return NextResponse.json({ error: "Failed to create room" }, { status: 500 });
  }
}