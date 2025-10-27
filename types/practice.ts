// types/practice.types.ts
export type ProgressStatus = 'not-started' | 'in-progress' | 'completed';

export interface PracticeItem {
  id: string;
  title: string;
  description?: string;
  slug: string;
  level: string;
  difficulty: string;
  type: 'grammar' | 'story';
  progressStatus: ProgressStatus;
  progress?: {
    completed: boolean;
    attempts: number;
    score: number;
    xpEarned: number;
  };
  xpReward: number;
  timeEstimate: number; // in minutes
}

export interface PracticeData {
  grammarTopics: PracticeItem[];
  stories: PracticeItem[];
  userStats: {
    totalXp: number;
    streak: number;
    level: number;
    xpToNextLevel: number;
    xpInCurrentLevel: number;
  };
}