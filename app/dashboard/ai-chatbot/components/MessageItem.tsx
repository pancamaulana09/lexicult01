'use client';

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Copy, Volume2, CheckCircle2, Check } from "lucide-react";
import { Message, DeviceType, levelColors } from "@/types";
import { useTheme } from "@/hooks/useTheme";

interface MessageItemProps {
  message: Message;
  index: number;
  currentDevice: DeviceType;
  // onPlayAudio dan onCopyMessage dihapus — diimplementasi lokal
}

const MessageItem: React.FC<MessageItemProps> = ({
  message,
  index,
  currentDevice,
}) => {
  const { themeClasses } = useTheme();
  const isUser = message.role === "user";
  const [copied, setCopied] = useState(false);

  // ✅ Fungsi TTS (Text-to-Speech) menggunakan Web Speech API
  const handlePlayAudio = () => {
    if (!window.speechSynthesis) {
      alert("Text-to-speech tidak didukung di browser ini.");
      return;
    }

    // Batalkan ucapan sebelumnya
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(message.text);
    utterance.lang = "de-DE"; // Bahasa Jerman (sesuai konteks belajar German)
    utterance.rate = 1.0;
    utterance.pitch = 1.0;

    window.speechSynthesis.speak(utterance);
  };

  // ✅ Fungsi copy ke clipboard
  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(message.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000); // Reset setelah 2 detik
    } catch (err) {
      console.error("Gagal menyalin:", err);
      // Fallback untuk browser lama (opsional)
      const textArea = document.createElement("textarea");
      textArea.value = message.text;
      textArea.style.position = "fixed";
      document.body.appendChild(textArea);
      textArea.select();
      try {
        document.execCommand("copy");
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (err2) {
        alert("Gagal menyalin teks.");
      }
      document.body.removeChild(textArea);
    }
  };

  const bubbleClasses = `
    px-4 py-3 rounded-2xl shadow relative break-words
    ${isUser ? "bg-primary-foreground text-primary-foreground-contrast" : `${themeClasses.card} ${themeClasses.text} ${themeClasses.border}`}
  `;

  const hoverActionsClasses = `
    absolute -right-2 top-1/2 transform -translate-y-1/2
    opacity-0 group-hover:opacity-100 transition-opacity
  `;

  const wrapperMaxWidth = currentDevice === "mobile" ? "max-w-[95%]" : "max-w-[80%]";

  return (
    <motion.div
      key={message.id}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ delay: index * 0.03 }}
      className={`flex ${isUser ? "justify-end" : "justify-start"} group my-1`}
    >
      <div className={`flex flex-col space-y-1 ${wrapperMaxWidth}`}>
        <div className={`relative ${bubbleClasses}`}>
          {message.isTyping ? (
            <div className="flex items-center space-x-2">
              <div className="flex space-x-1">
                {[0, 0.2, 0.4].map((delay, i) => (
                  <motion.div
                    key={i}
                    animate={{ scale: [1, 1.3, 1] }}
                    transition={{ repeat: Infinity, duration: 0.8, delay }}
                    className="w-2 h-2 bg-muted rounded-full"
                  />
                ))}
              </div>
              <span className="text-xs text-muted-foreground">LexiBot sedang mengetik...</span>
            </div>
          ) : (
            <>
              <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.text}</p>
              {message.level && message.category && (
                <div className={`flex items-center space-x-2 mt-2 pt-2 border-t ${themeClasses.border}`}>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${levelColors[message.level as keyof typeof levelColors]}`}>
                    {message.level}
                  </span>
                  <span className="text-xs text-muted-foreground">{message.category}</span>
                </div>
              )}
            </>
          )}

          {!message.isTyping && (
            <div className={hoverActionsClasses}>
              <div className={`flex items-center space-x-1 p-1 rounded-lg shadow ${themeClasses.card} ${themeClasses.border}`}>
                <button
                  onClick={handleCopyMessage}
                  className="p-1 rounded hover:bg-accent/10"
                  title={copied ? "Disalin!" : "Salin pesan"}
                >
                  {copied ? (
                    <Check className="w-4 h-4 text-success-foreground" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>

                {message.hasAudio && (
                  <button
                    onClick={handlePlayAudio}
                    className="p-1 rounded hover:bg-accent/10"
                    title="Putar audio (TTS)"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                )}

                {/* Like button — bisa dikembangkan jadi stateful nanti */}
                <button className="p-1 rounded hover:bg-accent/10" title="Suka">
                  <CheckCircle2 className="w-4 h-4 text-success-foreground" />
                </button>
              </div>
            </div>
          )}
        </div>

        <div className={`text-xs text-muted-foreground ${isUser ? "text-right" : "text-left"}`}>
          {message.timestamp.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}
        </div>
      </div>
    </motion.div>
  );
};

export default React.memo(MessageItem);