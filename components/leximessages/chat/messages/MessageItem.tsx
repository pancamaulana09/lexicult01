import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Message } from "@/types/leximessages/message";
import { format, isToday, isYesterday } from "date-fns";
import { MessageService } from "@/services/leximessages/messageService";
import { Trash2 } from "lucide-react";
import { useState } from "react";

interface MessageItemProps {
  message: Message;
  showAvatar: boolean;
  currentUserId?: number;
}

export function MessageItem({ message, showAvatar, currentUserId }: MessageItemProps) {
  const displayName = message.sender.displayName || message.sender.name || "User";
  const avatarFallback = displayName.charAt(0).toUpperCase();
  const [isDeleting, setIsDeleting] = useState(false);

  const formatTime = (date: Date) => {
    return format(new Date(date), "HH:mm");
  };

  const formatDate = (date: Date) => {
    if (isToday(new Date(date))) return "Today";
    if (isYesterday(new Date(date))) return "Yesterday";
    return format(new Date(date), "MMM d, yyyy");
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this message?")) return;
    
    try {
      setIsDeleting(true);
      await MessageService.deleteMessage(message.id, currentUserId || 0);
    } catch (error) {
      console.error("Failed to delete message:", error);
      alert("Failed to delete message");
    } finally {
      setIsDeleting(false);
    }
  };

  const canDelete = currentUserId === message.senderId;

  return (
    <div className="flex gap-3 group hover:bg-gray-900/50 p-2 rounded transition-colors">
      {showAvatar ? (
        <Avatar className="w-10 h-10 flex-shrink-0">
          <AvatarImage src={message.sender.imageUrl || ""} />
          <AvatarFallback className="bg-indigo-600 text-white">
            {avatarFallback}
          </AvatarFallback>
        </Avatar>
      ) : (
        <div className="w-10 flex-shrink-0"></div>
      )}
      
      <div className="flex-1 min-w-0">
        {showAvatar && (
          <div className="flex items-baseline gap-2 mb-1">
            <span className="font-medium text-white">{displayName}</span>
            <span className="text-xs text-gray-400">
              {formatTime(message.createdAt)}
            </span>
          </div>
        )}
        
        <div className="text-gray-100">
          {message.content.split("\n").map((line, i) => (
            <p key={i} className="mb-1 last:mb-0">
              {line}
            </p>
          ))}
        </div>
        
        {message.mediaUrl && (
          <div className="mt-2">
            <img 
              src={message.mediaUrl} 
              alt="Attachment" 
              className="max-w-xs rounded-lg"
            />
          </div>
        )}
      </div>
      
      {canDelete && (
        <div className="opacity-0 group-hover:opacity-100 transition-opacity">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleDelete}
            disabled={isDeleting}
            className="h-6 w-6 p-0 text-gray-400 hover:text-red-400"
          >
            <Trash2 className="h-3 w-3" />
          </Button>
        </div>
      )}
    </div>
  );
}