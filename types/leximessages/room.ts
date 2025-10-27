export interface ChatRoom {
    id: string;
    name: string | null;
    isGroup: boolean;
    createdAt: Date;
    updatedAt: Date;
  }
  
  export interface ChatRoomWithParticipants extends ChatRoom {
    participants: ChatParticipant[];
  }
  
  export interface ChatParticipant {
    id: string;
    roomId: string;
    userId: number;
    joinedAt: Date;
    user: {
      id: number;
      clerkId: string;
      email: string;
      name: string | null;
      imageUrl: string | null;
      displayName: string;
      bio: string | null;
      location: string | null;
    };
  }