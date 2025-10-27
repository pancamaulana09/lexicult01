"use client";

import { RoomHeader } from "@/components/leximessages/chat/room/RoomHeader";
import { MessageList } from "@/components/leximessages/chat/messages/MessageList";
import { MessageInput } from "@/components/leximessages/chat/messages/MessageInput";
import { useMessages } from "@/hooks/leximessages/messages/useMessages";
import { useRealtimeChat } from "@/hooks/leximessages/presence/useRealtimeChat";
import { ChatRoomWithParticipants, ChatParticipant } from "@/types/leximessages/room";
import { useState, useEffect } from "react";

interface ChatWindowProps {
  roomId: string;
  userId: number;
  room: ChatRoomWithParticipants | null;
}

export function ChatWindow({ roomId, userId, room }: ChatWindowProps) {
  const {
    messages,
    loading,
    hasMore,
    loadMoreMessages,
    addMessage,
    removeMessage,
  } = useMessages(roomId, userId);
  
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const [participants, setParticipants] = useState<ChatParticipant[]>(room?.participants || []);

  const handleNewMessage = (message: any) => {
    addMessage(message);
  };

  const handleTypingIndicator = (typing: any) => {
    if (typing.userId !== userId) {
      setTypingUsers((prev) => {
        if (typing.isTyping) {
          return [...new Set([...prev, typing.userName])];
        } else {
          return prev.filter((name) => name !== typing.userName);
        }
      });
    }
  };

  const handleUserJoined = (participant: ChatParticipant) => {
    setParticipants((prev) => {
      if (!prev.some(p => p.id === participant.id)) {
        return [...prev, participant];
      }
      return prev;
    });
  };

  const handleUserLeft = (data: { userId: number; roomId: string }) => {
    setParticipants((prev) => prev.filter(p => p.userId !== data.userId));
  };

  useRealtimeChat(
    roomId,
    userId,
    handleNewMessage,
    removeMessage,
    handleTypingIndicator,
    handleUserJoined,
    handleUserLeft
  );

  useEffect(() => {
    if (room) {
      setParticipants(room.participants);
    }
  }, [room]);

  if (!room) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-gray-800 text-gray-400">
        <div className="text-xl mb-2">Welcome to Discord Clone</div>
        <div>Select a channel to start chatting</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-gray-800">
      <RoomHeader 
        room={room} 
        typingUsers={typingUsers}
        participants={participants}
      />
      <MessageList
        messages={messages}
        hasMore={hasMore}
        loadMore={loadMoreMessages}
        loading={loading}
      />
      <MessageInput
        roomId={roomId}
        userId={userId}
      />
    </div>
  );
}