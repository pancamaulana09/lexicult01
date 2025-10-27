import  prisma  from "@/lib/prisma";
import { pusherServer } from "@/lib/pusher";
import { ParticipantWithUser } from "@/types/leximessages/participant";

export class ParticipantService {
  static async getRoomParticipants(roomId: string): Promise<ParticipantWithUser[]> {
    try {
      return await prisma.chatParticipant.findMany({
        where: { roomId },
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
        orderBy: {
          joinedAt: "asc",
        },
      });
    } catch (error) {
      console.error("Error fetching room participants:", error);
      throw new Error("Failed to fetch participants");
    }
  }

  static async joinRoom(userId: number, roomId: string): Promise<ParticipantWithUser> {
    try {
      const existing = await prisma.chatParticipant.findUnique({
        where: {
          roomId_userId: {
            roomId,
            userId,
          },
        },
      });

      if (existing) return existing as ParticipantWithUser;

      const participant = await prisma.chatParticipant.create({
        data: {
          roomId,
          userId,
        },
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
      });

      // Notify room participants
      await pusherServer.trigger(
        `room-${roomId}`,
        "user-joined",
        participant
      );

      return participant;
    } catch (error) {
      console.error("Error joining room:", error);
      throw new Error("Failed to join room");
    }
  }

  static async removeParticipant(participantId: string, roomId: string): Promise<void> {
    try {
      await prisma.chatParticipant.delete({
        where: { id: participantId },
      });

      // Notify room participants
      await pusherServer.trigger(
        `room-${roomId}`,
        "user-left",
        { participantId, roomId }
      );
    } catch (error) {
      console.error("Error removing participant:", error);
      throw new Error("Failed to remove participant");
    }
  }
}