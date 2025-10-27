// services/practiceService.ts
import  prisma  from '@/lib/prisma';
import { PracticeData, ProgressStatus } from '@/types/practice';

const determineProgressStatus = (progress: any): ProgressStatus => {
  if (!progress) return 'not-started';
  if (progress.completed) return 'completed';
  if (progress.attempts > 0) return 'in-progress';
  return 'not-started';
};

const calculateUserLevel = (totalXp: number): { level: number; xpInCurrentLevel: number; xpToNextLevel: number } => {
  // Simple level calculation: Level = sqrt(XP / 100)
  const level = Math.floor(Math.sqrt(totalXp / 100)) + 1;
  const xpForCurrentLevel = Math.pow(level - 1, 2) * 100;
  const xpForNextLevel = Math.pow(level, 2) * 100;
  const xpInCurrentLevel = totalXp - xpForCurrentLevel;
  const xpToNextLevel = xpForNextLevel - xpForCurrentLevel;
  
  return { level, xpInCurrentLevel, xpToNextLevel };
};

export const getPracticeData = async (userId: number): Promise<PracticeData> => {
  try {
    // Fetch user data for stats
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        totalXp: true,
        totalStreak: true,
        grammarProgress: {
          select: {
            xpEarned: true,
            completed: true,
          }
        },
        storyProgress: {
          select: {
            xpEarned: true,
            completed: true,
          }
        }
      }
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Calculate user stats
    const totalXp = user.totalXp;
    const streak = user.totalStreak;
    const { level, xpInCurrentLevel, xpToNextLevel } = calculateUserLevel(totalXp);

    // Fetch grammar topics with user progress
    const grammarTopics = await prisma.grammarTopic.findMany({
      include: {
        progress: {
          where: { userId },
          take: 1,
        },
      },
    });

    // Fetch stories with user progress
    const stories = await prisma.story.findMany({
      include: {
        progress: {
          where: { userId },
          take: 1,
        },
      },
    });

    // Transform grammar topics
    const grammarItems = grammarTopics.map(topic => ({
      id: topic.id,
      title: topic.title,
      description: topic.shortDesc,
      slug: topic.slug,
      level: topic.level,
      difficulty: topic.difficulty,
      type: 'grammar' as const,
      progressStatus: determineProgressStatus(topic.progress[0]),
      progress: topic.progress[0] || undefined,
      xpReward: 20, // Fixed XP reward for grammar
      timeEstimate: 5, // 5 minutes
    }));

    // Transform stories
    const storyItems = stories.map(story => ({
      id: story.id,
      title: story.title,
      description: story.description,
      slug: story.slug,
      level: story.level,
      difficulty: story.difficulty,
      type: 'story' as const,
      progressStatus: determineProgressStatus(story.progress[0]),
      progress: story.progress[0] || undefined,
      xpReward: 50, // Higher XP reward for stories
      timeEstimate: 10, // 10 minutes
    }));

    return {
      grammarTopics: grammarItems,
      stories: storyItems,
      userStats: {
        totalXp,
        streak,
        level,
        xpInCurrentLevel,
        xpToNextLevel
      }
    };
  } catch (error) {
    console.error('[PRACTICE_SERVICE_ERROR]', error);
    throw new Error('Failed to fetch practice data');
  }
};