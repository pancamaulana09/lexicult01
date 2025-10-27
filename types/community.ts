// types/community.ts
export interface Post {
  id: string;
  content: string;
  tags: string[];
  createdAt: string;
  user: {
    id: string;
    name: string | null;
    displayName: string;
    imageUrl: string | null;
    username: string;
  };
  likes: { userId: string }[];
  _count: {
    likes: number;
    comments: number;
  };
}