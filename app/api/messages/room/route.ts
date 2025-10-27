// app/api/messages/room/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const { userId: clerkId } = getAuth(req);

    if (!clerkId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get internal user id
    const currentUser = await prisma.user.findUnique({
      where: { clerkId },
      select: { id: true },
    });

    if (!currentUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Fetch rooms where the user participates
    const rooms = await prisma.chatParticipant.findMany({
      where: { userId: currentUser.id },
      select: {
        room: {
          select: {
            id: true,
            name: true,
            isGroup: true,
            participants: {
              where: { userId: { not: currentUser.id } },
              select: {
                user: {
                  select: {
                    id: true,
                    displayName: true,
                    imageUrl: true,
                  },
                },
              },
            },
            messages: {
              orderBy: { createdAt: "desc" },
              take: 1,
              select: {
                id: true,
                content: true,
                createdAt: true,
              },
            },
          },
        },
      },
      orderBy: {
        room: { updatedAt: "desc" },
      },
    });

    // Map to simpler structure
    const chatRooms = rooms.map(r => ({
      id: r.room.id,
      name: r.room.name,
      isGroup: r.room.isGroup,
      participant: r.room.participants[0]?.user || null,
      latestMessage: r.room.messages[0] || null,
    }));

    return NextResponse.json(chatRooms);

  } catch (error) {
    // console.loglogloglogerror("Failed to fetch chat rooms:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
