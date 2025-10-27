import { useState, useEffect } from "react";
import { TypingService } from "@/services/leximessages/typingService";

export function useTypingIndicator(roomId: string, userId: number) {
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    let timeout: NodeJS.Timeout;

    const sendTypingStatus = async (typing: boolean) => {
      if (roomId && userId) {
        try {
          await TypingService.sendTypingIndicator(roomId, userId, typing);
        } catch (error) {
          console.error("Failed to send typing indicator:", error);
        }
      }
    };

    if (isTyping) {
      sendTypingStatus(true);
      timeout = setTimeout(() => {
        setIsTyping(false);
        sendTypingStatus(false);
      }, 3000);
    }

    return () => {
      if (timeout) clearTimeout(timeout);
    };
  }, [isTyping, roomId, userId]);

  const startTyping = () => {
    if (!isTyping) {
      setIsTyping(true);
    }
  };

  return { isTyping, startTyping };
}