"use client";

import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageItem } from "@/components/leximessages/chat/messages/MessageItem";
import { Message } from "@/types/leximessages/message";
import { useEffect, useRef } from "react";

interface MessageListProps {
  messages: Message[];
  hasMore: boolean;
  loadMore: () => void;
  loading: boolean;
}

export function MessageList({ messages, hasMore, loadMore, loading }: MessageListProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const handleScroll = () => {
    if (scrollRef.current) {
      const { scrollTop } = scrollRef.current;
      if (scrollTop === 0 && hasMore && !loading) {
        loadMore();
      }
    }
  };

  return (
    <ScrollArea 
      className="flex-1 p-4" 
      ref={scrollRef} 
      onScroll={handleScroll}
    >
      {hasMore && loading && (
        <div className="text-center py-4 text-gray-400">
          Loading more messages...
        </div>
      )}
      
      <div className="space-y-4">
        {messages.map((message, index) => {
          const showAvatar = 
            index === 0 || 
            messages[index - 1]?.senderId !== message.senderId ||
            new Date(message.createdAt).getTime() - new Date(messages[index - 1]?.createdAt).getTime() > 300000; // 5 minutes
          
          return (
            <MessageItem 
              key={message.id} 
              message={message} 
              showAvatar={showAvatar}
            />
          );
        })}
        <div ref={messagesEndRef} />
      </div>
    </ScrollArea>
  );
}