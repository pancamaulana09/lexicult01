// services/leximessages/roomService.ts

import prisma from "@/lib/prisma";
import { pusherServer } from "@/lib/pusher";
import { ChatRoom, ChatRoomWithParticipants } from "@/types/leximessages/room";

export class RoomService {
  static async getUserRooms(userId: number): Promise<ChatRoomWithParticipants[]> {
    // Prisma is server-side only, no need for additional checks

    try {
      return await prisma.chatRoom.findMany({
        where: {
          participants: {
            some: {
              userId: userId,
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
    } catch (error) {
      console.error("Error fetching user rooms:", error);
      throw new Error("Failed to fetch rooms");
    }
  }

  static async getRoom(roomId: string, userId: number): Promise<ChatRoomWithParticipants | null> {
    if (!prisma) {
      throw new Error("RoomService can only be used on the server side");
    }
    
    try {
      const room = await prisma.chatRoom.findUnique({
        where: { id: roomId },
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

      if (!room) return null;

      // Check if user is participant
      const isParticipant = room.participants.some(p => p.userId === userId);
      if (!isParticipant) return null;

      return room;
    } catch (error) {
      console.error("Error fetching room:", error);
      throw new Error("Failed to fetch room");
    }
  }

  static async createRoom(
    name: string,
    creatorId: number,
    participantIds: number[] = []
  ): Promise<ChatRoomWithParticipants> {
    if (!prisma) {
      throw new Error("RoomService can only be used on the server side");
    }

    try {
      const room = await prisma.chatRoom.create({
        data: {
          name,
          isGroup: true,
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
      });

      // Add creator as participant
      await prisma.chatParticipant.create({
        data: {
          roomId: room.id,
          userId: creatorId,
        },
      });

      // Add other participants
      if (participantIds.length > 0) {
        await Promise.all(
          participantIds.map(userId =>
            prisma.chatParticipant.create({
              data: {
                roomId: room.id,
                userId,
              },
            })
          )
        );
      }

      return room;
    } catch (error) {
      console.error("Error creating room:", error);
      throw new Error("Failed to create room");
    }
  }

  static async deleteRoom(roomId: string, userId: number): Promise<void> {
    if (!prisma) {
      throw new Error("RoomService can only be used on the server side");
    }

    try {
      // Verify user has permission to delete (creator/admin)
      const room = await prisma.chatRoom.findUnique({
        where: { id: roomId },
        include: {
          participants: true,
        },
      });

      if (!room) {
        throw new Error("Room not found");
      }

      // Check if user is creator (you can add admin logic here)
      const isCreator = room.participants.some(
        p => p.userId === userId && p.id === room.participants[0].id
      );

      if (!isCreator) {
        throw new Error("Unauthorized to delete this room");
      }

      await prisma.chatRoom.delete({
        where: { id: roomId },
      });

      // Notify all participants
      await pusherServer.trigger(`room-${roomId}`, "room-deleted", { roomId });
    } catch (error) {
      console.error("Error deleting room:", error);
      throw new Error("Failed to delete room");
    }
  }

  static async leaveRoom(roomId: string, userId: number): Promise<void> {
    if (!prisma) {
      throw new Error("RoomService can only be used on the server side");
    }

    try {
      await prisma.chatParticipant.delete({
        where: {
          roomId_userId: {
            roomId,
            userId,
          },
        },
      });

      // Notify room participants
      await pusherServer.trigger(
        `room-${roomId}`,
        "user-left",
        { userId, roomId }
      );
    } catch (error) {
      console.error("Error leaving room:", error);
      throw new Error("Failed to leave room");
    }
  }
}