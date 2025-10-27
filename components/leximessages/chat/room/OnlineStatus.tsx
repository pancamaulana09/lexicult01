import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ChatParticipant } from "@/types/room";

interface OnlineStatusProps {
  participants: ChatParticipant[];
}

export function OnlineStatus({ participants }: OnlineStatusProps) {
  const onlineParticipants = participants.filter(p => p.user); // Simplified for now

  return (
    <div className="p-4 border-t border-gray-700 bg-gray-800">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
          Online — {onlineParticipants.length}
        </h3>
      </div>
      
      <div className="space-y-2">
        {onlineParticipants.map((participant) => (
          <div key={participant.id} className="flex items-center space-x-2">
            <div className="relative">
              <Avatar className="w-6 h-6">
                <AvatarImage src={participant.user.imageUrl || ""} />
                <AvatarFallback className="bg-green-500 text-white text-xs">
                  {participant.user.displayName?.charAt(0) || "U"}
                </AvatarFallback>
              </Avatar>
              <div className="absolute bottom-0 right-0 w-2 h-2 bg-green-500 rounded-full border border-gray-800"></div>
            </div>
            <span className="text-sm text-gray-200 truncate">
              {participant.user.displayName || participant.user.name || "User"}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}