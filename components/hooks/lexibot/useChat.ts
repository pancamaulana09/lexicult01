"use client";
import { useState, useEffect, useCallback, useRef } from 'react';
import { Message, ChatSession, DeviceType } from '@/types'
import { initialMessages, initialChatSessions } from '@/lib/constants'

export const useChat = () => {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [chatSessions, setChatSessions] = useState<ChatSession[]>(initialChatSessions);
  const [activeChatId, setActiveChatId] = useState("1");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentDevice, setCurrentDevice] = useState<DeviceType>("desktop");
  const [showPromptHelper, setShowPromptHelper] = useState(false);
  
  // User profile data
  const [userLevel] = useState("A1");
  const [studyStreak, setStudyStreak] = useState(7);
  const [wordsLearned, setWordsLearned] = useState(156);

  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const checkDevice = () => {
      const width = window.innerWidth;
      if (width < 768) setCurrentDevice("mobile");
      else if (width < 1024) setCurrentDevice("tablet");
      else setCurrentDevice("desktop");
    };
    checkDevice();
    window.addEventListener("resize", checkDevice);
    return () => window.removeEventListener("resize", checkDevice);
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);
  
  const simulateTyping = useCallback(() => {
    const typingMessage: Message = {
      id: `typing-${Date.now()}`,
      role: "bot",
      text: "",
      timestamp: new Date(),
      isTyping: true,
    };
    setMessages(prev => [...prev, typingMessage]);
  }, []);

  const sendMessage = useCallback(async (messageText?: string) => {
    const textToSend = messageText || input;
    if (!textToSend.trim() || loading) return;

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: "user",
      text: textToSend,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setLoading(true);
    simulateTyping();

    try {
      // Your API call logic here...
      await new Promise(res => setTimeout(res, 1500)); // Simulating API delay
      
      const botResponse = `Ini adalah jawaban untuk: "${textToSend}". Di sini akan ada penjelasan lengkap, contoh dalam bahasa Jerman, dan terjemahannya. Viel Erfolg! (Semoga berhasil!)`;

      setMessages(prev => prev.filter(msg => !msg.isTyping));
      
      const botMessage: Message = {
        id: `bot-${Date.now()}`,
        role: "bot",
        text: botResponse,
        timestamp: new Date(),
        level: userLevel,
        category: "Learning",
        hasAudio: true
      };
      
      setMessages(prev => [...prev, botMessage]);

      setChatSessions(prev => 
        prev.map(session => 
          session.id === activeChatId 
            ? { 
                ...session, 
                lastMessage: botMessage.text.slice(0, 50) + (botMessage.text.length > 50 ? '...' : ''),
                timestamp: new Date()
              }
            : session
        )
      );
      setWordsLearned(prev => prev + Math.floor(Math.random() * 3) + 1);

    } catch (error: any) {
      console.error("Send message error:", error);
      setMessages(prev => prev.filter(msg => !msg.isTyping));
      setMessages(prev => [
        ...prev,
        {
          id: `error-${Date.now()}`,
          role: "bot",
          text: `⚠️ Entschuldigung, terjadi kesalahan.`,
          timestamp: new Date(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  }, [input, loading, activeChatId, userLevel, simulateTyping]);
  
  const createNewChat = useCallback(() => {
    const newChat: ChatSession = {
      id: `chat-${Date.now()}`,
      title: `Pelajaran Baru`,
      lastMessage: "Mulai percakapan...",
      timestamp: new Date(),
      level: userLevel,
      category: "General"
    };
    setChatSessions(prev => [newChat, ...prev]);
    setActiveChatId(newChat.id);
    setMessages([{
      id: `welcome-${Date.now()}`,
      role: "bot",
      text: `Hallo! Sesi baru dimulai. Wie kann ich Ihnen heute helfen? 🇩🇪`,
      timestamp: new Date(),
      level: userLevel,
      category: "General"
    }]);
  }, [userLevel]);

  const switchChat = useCallback((chatId: string) => {
    setActiveChatId(chatId);
    const chat = chatSessions.find(c => c.id === chatId);
    setMessages([{
      id: `welcome-${Date.now()}`,
      role: "bot",
      text: `Willkommen zurück! Mari lanjutkan pelajaran ${chat?.category || ''}.`,
      timestamp: new Date(),
      level: chat?.level || userLevel,
      category: chat?.category || "General"
    }]);
  }, [chatSessions, userLevel]);

  const playAudio = (text: string) => {
    if ('speechSynthesis' in window && !isMuted) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'de-DE';
      utterance.rate = 0.8;
      speechSynthesis.speak(utterance);
    }
  };
  
  return {
    // State
    messages,
    chatSessions,
    activeChatId,
    input,
    loading,
    isSidebarOpen,
    isMuted,
    currentDevice,
    showPromptHelper,
    userLevel,
    studyStreak,
    wordsLearned,
    chatEndRef,

    // Setters & Handlers
    setMessages,
    setInput,
    setLoading,
    setIsSidebarOpen,
    setIsMuted,
    setShowPromptHelper,
    sendMessage,
    createNewChat,
    switchChat,
    playAudio,
  };
};