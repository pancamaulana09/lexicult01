export interface Participant {
    id: string;
    roomId: string;
    userId: number;
    joinedAt: Date;
  }
  
  export interface ParticipantWithUser extends Participant {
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