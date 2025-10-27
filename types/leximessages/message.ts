export interface Message {
  id: string;
  content: string;
  roomId: string;
  senderId: number;
  mediaUrl: string | null;
  read: boolean;
  createdAt: Date;
  updatedAt: Date;
  sender: {
    id: number;
    clerkId: string;
    email: string;
    name: string | null;
    imageUrl: string | null;
    displayName: string;
    bio: string | null;
    location: string | null;
  };
  reactions?: { emoji: string; count: number; users: number[] }[];
}

export interface MessageCreateInput {
  content: string;
  roomId: string;
  mediaUrl?: string;
}

export interface MessagePagination {
  messages: Message[];
  nextCursor: string | null;
}