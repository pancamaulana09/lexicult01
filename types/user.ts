// types/user.ts

export type UserProfile = {
  user: {
    id: number;
    displayName: string;
    username: string;
    imageUrl: string | null;
    bio: string | null;
    location: string | null;
    totalXp: number;
    totalStreak: number;
    longestStreak: number;
    dailyGoal: number;
    joinDate: string; // ISO date string
  };
  languages: {
    id: number;
    name: string;
    level: string; // CEFRLevel
    xp: number;
    streak: number;
    dailyGoal: number;
  }[];
  grammarProgress: {
    id: string;
    topicTitle: string;
    language: string;
    level: string; // CEFRLevel
    completed: boolean;
    score: number;
    xpEarned: number;
    completedAt: string | null; // ISO date string
  }[];
  quizProgress: {
    id: string;
    quizTitle: string;
    topicTitle: string | null;
    completed: boolean;
    score: number;
    xpEarned: number;
    completedAt: string | null; // ISO date string
  }[];
  notifications: {
    id: string;
    title: string;
    description: string;
    type: string;
    timestamp: string; // ISO date string
    read: boolean;
  }[];
  followStats: {
    followers: number;
    following: number;
  };
};
