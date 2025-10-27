// app/GermanLearningChatbot.tsx
"use client";

import React, { useRef } from "react";
import { useTheme } from "@/hooks/useTheme";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import PromptHelperModal from "./components/PromptHelperModal";
import ChatInput from "./components/ChatInput";
import MessageList from "./components/MessageList";
import { useDeviceDetection } from "@/hooks/useDeviceDetection";
import { useAudio } from "@/hooks/useAudio";
import { useChatState } from "@/hooks/useChatState";

export default function GermanLearningChatbot() {
  const { themeClasses } = useTheme();
  const currentDevice = useDeviceDetection();
  const { isMuted, setIsMuted, playAudio } = useAudio();
  const chatEndRef = useRef<HTMLDivElement>(null);

  const {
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
  } = useChatState(chatEndRef);

  return (
    <div className={`flex h-screen bg-background`}>
      {/* Sidebar */}
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        currentDevice={currentDevice}
        userProgress={userProgress}
        chatSessions={chatSessions}
        activeChatId={activeChatId}
        onCreateNewChat={createNewChat}
        onShowPromptHelper={() => setShowPromptHelper(true)}
        onSwitchChat={switchChat}
      />

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col relative">
        <Header
          currentDevice={currentDevice}
          userLevel={userProgress.level}
          loading={loading}
          isRecording={isRecording}
          isMuted={isMuted}
          onToggleSidebar={() => setIsSidebarOpen(true)}
          onToggleRecording={() => setIsRecording(!isRecording)}
          onToggleMute={() => setIsMuted(!isMuted)}
          onSearch={setSearchQuery}
        />

        <PromptHelperModal
          isOpen={showPromptHelper}
          onClose={() => setShowPromptHelper(false)}
          onUseTemplate={handleUseTemplate}
        />

        <div className="flex-1 overflow-hidden flex flex-col">
          <MessageList
            messages={searchQuery ? filteredMessages : messages}
            playAudio={playAudio}
            chatEndRef={chatEndRef}
            onCopyMessage={(text) => navigator.clipboard.writeText(text)}
          />

          <ChatInput
            input={input}
            loading={loading}
            currentDevice={currentDevice}
            setInput={setInput}
            onSendMessage={sendMessage}
          />
        </div>
      </div>

      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && currentDevice !== "desktop" && (
        <div
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 bg-black/40 z-40"
        />
      )}
    </div>
  );
}
