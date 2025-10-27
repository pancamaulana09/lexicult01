// services/leximessages/messageService.ts

import prisma from "@/lib/prisma";
import { pusherServer } from "@/lib/pusher";
import { Message, MessageCreateInput, MessagePagination } from "@/types/leximessages/message";

export class MessageService {
  static async getRoomMessages(
    roomId: string,
    cursor?: string,
    limit: number = 50
  ): Promise<MessagePagination> {
    try {
      const where = cursor
        ? {
            roomId,
            createdAt: {
              lt: new Date(cursor),
            },
          }
        : { roomId };

      const messages = await prisma.message.findMany({
        where,
        include: {
          sender: {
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
          createdAt: "desc",
        },
        take: limit,
      });

      const nextCursor =
        messages.length === limit
          ? messages[messages.length - 1].createdAt.toISOString()
          : null;

      return {
        messages: messages.reverse(),
        nextCursor,
      };
    } catch (error) {
      console.error("Error fetching room messages:", error);
      throw new Error("Failed to fetch messages");
    }
  }

  static async createMessage(
    data: MessageCreateInput,
    senderId: number
  ): Promise<Message> {
    try {
      const message = await prisma.message.create({
        data: {
          content: data.content,
          roomId: data.roomId,
          senderId,
          mediaUrl: data.mediaUrl || null,
        },
        include: {
          sender: {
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

      // Update room's updatedAt timestamp
      await prisma.chatRoom.update({
        where: { id: data.roomId },
        data: { updatedAt: new Date() },
      });

      // Mark message as unread for other participants
      await prisma.message.update({
        where: { id: message.id },
        data: {
          read: false,
        },
      });

      // Trigger real-time events
      await pusherServer.trigger(`room-${data.roomId}`, "new-message", message);
      await pusherServer.trigger(
        `user-${senderId}`,
        "message-sent",
        message
      );

      return message;
    } catch (error) {
      console.error("Error creating message:", error);
      throw new Error("Failed to send message");
    }
  }

  static async getMessage(messageId: string): Promise<Message | null> {
    try {
      return await prisma.message.findUnique({
        where: { id: messageId },
        include: {
          sender: {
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
    } catch (error) {
      console.error("Error fetching message:", error);
      throw new Error("Failed to fetch message");
    }
  }

  static async deleteMessage(messageId: string, userId: number): Promise<void> {
    try {
      const message = await prisma.message.findUnique({
        where: { id: messageId },
      });

      if (!message) {
        throw new Error("Message not found");
      }

      // Only sender can delete their message
      if (message.senderId !== userId) {
        throw new Error("Unauthorized to delete this message");
      }

      await prisma.message.delete({
        where: { id: messageId },
      });

      // Notify room participants
      await pusherServer.trigger(
        `room-${message.roomId}`,
        "message-deleted",
        { messageId, roomId: message.roomId }
      );
    } catch (error) {
      console.error("Error deleting message:", error);
      throw new Error("Failed to delete message");
    }
  }

  static async markMessagesAsRead(roomId: string, userId: number): Promise<void> {
    try {
      await prisma.message.updateMany({
        where: {
          roomId,
          senderId: {
            not: userId,
          },
          read: false,
        },
        data: {
          read: true,
        },
      });

      // Trigger read status update
      await pusherServer.trigger(
        `room-${roomId}`,
        "messages-read",
        { roomId, userId }
      );
    } catch (error) {
      console.error("Error marking messages as read:", error);
      throw new Error("Failed to mark messages as read");
    }
  }

  static async getUnreadCounts(userId: number): Promise<Record<string, number>> {
    try {
      const unreadCounts = await prisma.message.groupBy({
        by: ["roomId"],
        where: {
          senderId: {
            not: userId,
          },
          read: false,
          room: {
            participants: {
              some: {
                userId,
              },
            },
          },
        },
        _count: {
          _all: true,
        },
      });

      return unreadCounts.reduce((acc: Record<string, number>, curr: any) => {
        acc[curr.roomId] = curr._count._all;
        return acc;
      }, {});
    } catch (error) {
      console.error("Error fetching unread counts:", error);
      throw new Error("Failed to fetch unread counts");
    }
  }
}