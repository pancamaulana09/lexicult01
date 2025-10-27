// features/german-chat/MessageList.tsx
"use client";

import { AnimatePresence } from "framer-motion";
import MessageItem from "./MessageItem";
import { Message } from "@/types";

interface MessageListProps {
  messages: Message[];
  playAudio: (text: string) => void;
  chatEndRef: React.RefObject<HTMLDivElement>;
}

export default function MessageList({ messages, playAudio, chatEndRef }: MessageListProps) {
  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4">
      <AnimatePresence initial={false}>
        {messages.map((message) => (
          <MessageItem key={message.id} message={message} playAudio={playAudio} />
        ))}
      </AnimatePresence>
      <div ref={chatEndRef} />
    </div>
  );
}