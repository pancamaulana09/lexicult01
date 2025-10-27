"use client";

import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useChatRooms } from "@/hooks/leximessages/rooms/useChatRooms";
import { useRouter } from "next/navigation";
import { Plus, Hash, Bell, Settings, Users } from "lucide-react";
import { useState } from "react";
import { RoomService } from "@/services/leximessages/roomService";

interface ChatSidebarProps {
  userId: number;
  currentRoomId?: string;
}

export function ChatSidebar({ userId, currentRoomId }: ChatSidebarProps) {
  const { rooms, loading, error, refreshRooms } = useChatRooms(userId);
  const router = useRouter();
  const [creatingRoom, setCreatingRoom] = useState(false);

  const handleCreateRoom = async () => {
    try {
      setCreatingRoom(true);
      const roomName = prompt("Enter room name:");
      if (roomName) {
        const room = await RoomService.createRoom(roomName, userId);
        refreshRooms();
        router.push(`/channels/${room.id}`);
      }
    } catch (error) {
      console.error("Failed to create room:", error);
      alert("Failed to create room");
    } finally {
      setCreatingRoom(false);
    }
  };

  if (loading) {
    return (
      <div className="p-4 flex items-center justify-center h-full bg-gray-900">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 text-center text-red-500 bg-gray-900">
        Error loading rooms
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-gray-900 text-white w-60 border-r border-gray-800">
      <div className="p-4 border-b border-gray-800">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold truncate">Discord Clone</h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCreateRoom}
            disabled={creatingRoom}
            className="h-8 w-8 p-0"
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>
      
      <ScrollArea className="flex-1">
        <div className="p-2">
          <div className="px-2 py-1 text-xs font-semibold text-gray-400 uppercase tracking-wider">
            Text Channels
          </div>
          {rooms.map((room) => (
            <Button
              key={room.id}
              variant={currentRoomId === room.id ? "secondary" : "ghost"}
              className="w-full justify-start mb-1 h-8 text-sm hover:bg-gray-800"
              onClick={() => router.push(`/channels/${room.id}`)}
            >
              <Hash className="h-4 w-4 mr-2 text-gray-400" />
              <span className="truncate">
                {room.name || `Room ${room.id.slice(0, 8)}`}
              </span>
            </Button>
          ))}
        </div>
      </ScrollArea>
      
      <div className="p-2 border-t border-gray-800">
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center space-x-2">
            <Avatar className="h-8 w-8">
              <AvatarImage src="" />
              <AvatarFallback className="bg-indigo-600">U</AvatarFallback>
            </Avatar>
            <span className="text-sm font-medium truncate">User</span>
          </div>
          <div className="flex space-x-1">
            <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
              <Bell className="h-3 w-3" />
            </Button>
            <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
              <Settings className="h-3 w-3" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}