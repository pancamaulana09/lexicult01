import  prisma  from "@/lib/prisma";
import { pusherServer } from "@/lib/pusher";
import { TypingIndicator } from "@/types/leximessages/typing";

export class TypingService {
  static async sendTypingIndicator(
    roomId: string,
    userId: number,
    isTyping: boolean
  ): Promise<void> {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { displayName: true, name: true },
      });

      if (user) {
        const typingData: TypingIndicator = {
          roomId,
          userId,
          userName: user.displayName || user.name || "User",
          isTyping,
        };

        await pusherServer.trigger(
          `room-${roomId}`,
          "typing-indicator",
          typingData
        );
      }
    } catch (error) {
      console.error("Error sending typing indicator:", error);
      throw new Error("Failed to send typing indicator");
    }
  }
}