import { useEffect, useState } from "react";
import { pusherClient } from "@/lib/pusher";
import { Message, TypingIndicator } from "@/types/leximessages/message";

export function useRealtimeChat(
  roomId: string,
  userId: number,
  onNewMessage: (message: Message) => void,
  onMessageDeleted?: (messageId: string) => void,
  onTypingIndicator?: (typing: TypingIndicator) => void,
  onUserJoined?: (participant: any) => void,
  onUserLeft?: (data: { userId: number; roomId: string }) => void
) {
  const [typingUsers, setTypingUsers] = useState<string[]>([]);

  useEffect(() => {
    if (!roomId) return;

    const channel = pusherClient.subscribe(`room-${roomId}`);

    channel.bind("new-message", (message: Message) => {
      onNewMessage(message);
    });

    channel.bind("message-deleted", (data: { messageId: string }) => {
      if (onMessageDeleted) {
        onMessageDeleted(data.messageId);
      }
    });

    channel.bind("typing-indicator", (typing: TypingIndicator) => {
      if (onTypingIndicator) {
        onTypingIndicator(typing);
      }

      if (typing.userId !== userId) {
        setTypingUsers((prev) => {
          if (typing.isTyping) {
            return [...new Set([...prev, typing.userName])];
          } else {
            return prev.filter((name) => name !== typing.userName);
          }
        });
      }
    });

    channel.bind("user-joined", (participant: any) => {
      if (onUserJoined) {
        onUserJoined(participant);
      }
    });

    channel.bind("user-left", (data: { userId: number; roomId: string }) => {
      if (onUserLeft) {
        onUserLeft(data);
      }
    });

    return () => {
      channel.unbind("new-message");
      channel.unbind("message-deleted");
      channel.unbind("typing-indicator");
      channel.unbind("user-joined");
      channel.unbind("user-left");
      pusherClient.unsubscribe(`room-${roomId}`);
    };
  }, [
    roomId,
    userId,
    onNewMessage,
    onMessageDeleted,
    onTypingIndicator,
    onUserJoined,
    onUserLeft
  ]);

  return { typingUsers };
}