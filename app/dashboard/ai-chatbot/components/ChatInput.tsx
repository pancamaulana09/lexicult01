'use client';

import React, { useRef, useLayoutEffect } from "react";
import { motion } from "framer-motion";
import { Send } from "lucide-react";

interface ChatInputProps {
  input: string;
  loading: boolean;
  setInput: (value: string) => void;
  onSendMessage: (messageText?: string) => void;
}

const ChatInput: React.FC<ChatInputProps> = ({
  input,
  loading,
  setInput,
  onSendMessage
}) => {
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea height
  useLayoutEffect(() => {
    const el = inputRef.current;
    if (el) {
      el.style.height = "auto";
      el.style.height = Math.min(el.scrollHeight, 200) + "px";
    }
  }, [input]);

  return (
    <div className="sticky bottom-0 w-full border-t bg-background px-4 py-3">
      <div className="max-w-4xl mx-auto flex items-end gap-2">
        <div className="flex-1 relative">
          <textarea
            ref={inputRef}
            placeholder="Ketik pesan..."
            value={input}
            disabled={loading}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                onSendMessage();
              }
            }}
            className="w-full px-4 py-3 pr-12 rounded-full border border-input bg-transparent text-base placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-none"
            rows={1}
            style={{ minHeight: "48px", maxHeight: "200px" }}
          />
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onSendMessage()}
            disabled={loading || !input.trim()}
            className="absolute right-2 bottom-2 p-2 rounded-full hover:bg-primary/10 disabled:opacity-50"
          >
            <Send className="w-5 h-5" />
          </motion.button>
        </div>
      </div>
    </div>
  );
};

export default React.memo(ChatInput);
