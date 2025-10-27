import { useState, useEffect } from "react";
import {
  initialMessages,
  initialChatSessions,
} from "@/lib/constants";
import { ChatService } from "@/services/chatServices";
import type {
  Message,
  ChatSession,
  UserProgress,
  PromptTemplate,
} from "@/types";

export const useChatState = (chatEndRef: React.RefObject<HTMLDivElement>) => {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [showPromptHelper, setShowPromptHelper] = useState(false);
  const [chatSessions, setChatSessions] = useState<ChatSession[]>(initialChatSessions);
  const [activeChatId, setActiveChatId] = useState(initialChatSessions[0].id);
  const [userProgress, setUserProgress] = useState<UserProgress>({
    level: "A1",
    studyStreak: 7,
    wordsLearned: 156,
  });

  const filteredMessages = messages.filter(msg =>
    msg.text.toLowerCase().includes(searchQuery.toLowerCase())
  );

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (messageText?: string) => {
    const textToSend = messageText || input;
    if (!textToSend.trim() || loading) return;

    setMessages(prev => [
      ...prev,
      ChatService.createUserMessage(textToSend),
      { id: `typing-${Date.now()}`, role: "bot", text: "", timestamp: new Date(), isTyping: true }
    ]);
    setInput("");
    setLoading(true);

    const response = await ChatService.sendMessage(activeChatId, textToSend, userProgress.level);

    setMessages(prev => prev.filter(msg => !msg.isTyping));
    if (response.success) {
      setMessages(prev => [
        ...prev,
        ChatService.createBotMessage(response.output, userProgress.level)
      ]);
      setChatSessions(prev =>
        prev.map(session =>
          session.id === activeChatId
            ? {
                ...session,
                lastMessage: response.output.slice(0, 50) + (response.output.length > 50 ? '...' : ''),
                timestamp: new Date()
              }
            : session
        )
      );
      setUserProgress(prev => ({
        ...prev,
        wordsLearned: prev.wordsLearned + Math.floor(Math.random() * 3) + 1
      }));
    } else {
      setMessages(prev => [
        ...prev,
        ChatService.createErrorMessage(response.output)
      ]);
    }
    setLoading(false);
  };

  const createNewChat = (category = "General", level = userProgress.level) => {
    const newChat: ChatSession = {
      id: `chat-${Date.now()}`,
      title: `${category} - ${level}`,
      lastMessage: "",
      timestamp: new Date(),
      level,
      category
    };
    setChatSessions(prev => [newChat, ...prev]);
    setActiveChatId(newChat.id);
    setMessages([
      ChatService.createBotMessage(
        `Hallo! Willkommen zur ${category} Lektion auf ${level} Level. Wie kann ich Ihnen heute helfen? 🇩🇪`,
        level,
        category
      )
    ]);
  };

  const switchChat = (chatId: string) => {
    setActiveChatId(chatId);
    const chat = chatSessions.find(c => c.id === chatId);
    setMessages([
      ChatService.createBotMessage(
        `Willkommen zurück! Lassen Sie uns mit ${chat?.category} auf ${chat?.level} Level fortfahren. 📚`,
        chat?.level || userProgress.level,
        chat?.category || "General"
      )
    ]);
  };

  const handleUseTemplate = (template: PromptTemplate) => {
    sendMessage(template.prompt);
    setShowPromptHelper(false);
  };

  return {
    input,
    setInput,
    loading,
    messages,
    filteredMessages,
    searchQuery,
    setSearchQuery,
    isSidebarOpen,
    setIsSidebarOpen,
    isRecording,
    setIsRecording,
    showPromptHelper,
    setShowPromptHelper,
    chatSessions,
    activeChatId,
    userProgress,
    sendMessage,
    createNewChat,
    switchChat,
    handleUseTemplate
  };
};
