"use client";

import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Paperclip, Send, Smile, Gift } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { MessageService } from "@/services/leximessages/messageService";
import { useTypingIndicator } from "@/hooks/leximessages/messages/useTypingIndicator";

interface MessageInputProps {
  roomId: string;
  userId: number;
}

export function MessageInput({ roomId, userId }: MessageInputProps) {
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { startTyping } = useTypingIndicator(roomId, userId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || isLoading) return;

    setIsLoading(true);
    try {
      await MessageService.createMessage(
        {
          content: message.trim(),
          roomId,
        },
        userId
      );
      setMessage("");
    } catch (error) {
      console.error("Failed to send message:", error);
      alert("Failed to send message");
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e as any);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(e.target.value);
    startTyping();
  };

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [message]);

  return (
    <form onSubmit={handleSubmit} className="p-4 border-t border-gray-700 bg-gray-800">
      <div className="flex gap-2 items-end">
        <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-white">
          <Gift className="h-4 w-4" />
        </Button>
        
        <div className="flex-1 relative">
          <Textarea
            ref={textareaRef}
            value={message}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            placeholder={`Message #${roomId.slice(0, 8)}`}
            className="min-h-[44px] max-h-[120px] resize-none bg-gray-700 border-0 text-white placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 rounded-lg"
            disabled={isLoading}
          />
        </div>
        
        <Button 
          type="button" 
          variant="ghost" 
          size="icon" 
          className="h-8 w-8 text-gray-400 hover:text-white"
          disabled={!message.trim()}
        >
          <Paperclip className="h-4 w-4" />
        </Button>
        
        <Button 
          type="submit" 
          size="icon" 
          className="h-8 w-8 bg-indigo-600 hover:bg-indigo-700"
          disabled={!message.trim() || isLoading}
        >
          <Send className="h-4 w-4" />
        </Button>
      </div>
    </form>
  );
}