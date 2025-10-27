import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ChatRoomWithParticipants, ChatParticipant } from "@/types/room";
import { Hash, Bell, Pin, Search, Users } from "lucide-react";

interface RoomHeaderProps {
  room: ChatRoomWithParticipants | null;
  typingUsers: string[];
  participants: ChatParticipant[];
}

export function RoomHeader({ room, typingUsers, participants }: RoomHeaderProps) {
  const isTyping = typingUsers.length > 0;
  const typingText =
    typingUsers.length === 1
      ? `${typingUsers[0]} is typing...`
      : typingUsers.length === 2
      ? `${typingUsers[0]} and ${typingUsers[1]} are typing...`
      : typingUsers.length > 2
      ? `${typingUsers[0]} and ${typingUsers.length - 1} others are typing...`
      : "";

  return (
    <div className="flex items-center justify-between p-4 border-b border-gray-700 bg-gray-800">
      <div className="flex items-center space-x-2">
        <Hash className="h-5 w-5 text-gray-400" />
        <h2 className="text-lg font-semibold text-white">
          {room?.name || (room?.id ? `Room ${room.id.slice(0, 8)}` : "Select a room")}
        </h2>
        {isTyping && (
          <span className="text-sm text-gray-400 italic ml-2">
            {typingText}
          </span>
        )}
      </div>
      
      <div className="flex items-center space-x-2">
        <div className="flex items-center space-x-1 text-gray-400">
          <Users className="h-4 w-4" />
          <span className="text-sm">{participants.length}</span>
        </div>
        <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white">
          <Search className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white">
          <Bell className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white">
          <Pin className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}