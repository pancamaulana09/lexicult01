import { PrismaClient } from '@/lib/generated/prisma/client';

const prisma = new PrismaClient();

export class StoryProgressService {
  static async updateStoryProgress(
    userId: number,
    storySlug: string,
    progressData: {
      completed?: boolean;
      currentPage?: number;
      totalPages?: number;
      timeSpent?: number;
    }
  ) {
    const story = await prisma.story.findUnique({
      where: { slug: storySlug }
    });
    
    if (!story) throw new Error('Story not found');
    
    // Calculate progress percentage
    const progressPercentage = progressData.totalPages 
      ? Math.round(((progressData.currentPage || 0) / progressData.totalPages) * 100) 
      : 0;
    
    // Update or create story progress
    const updatedProgress = await prisma.storyProgress.upsert({
      where: {
        userId_storyId: {
          userId,
          storyId: story.id
        }
      },
      create: {
        userId,
        storyId: story.id,
        completed: progressData.completed || false,
        attempts: 1,
        score: progressPercentage,
        xpEarned: progressData.completed ? 50 : Math.floor(progressPercentage / 2),
        correctCount: 0,
        incorrectCount: 0,
        completedAt: progressData.completed ? new Date() : null
      },
      update: {
        completed: progressData.completed || false,
        score: progressPercentage,
        xpEarned: {
          increment: progressData.completed && !progressData.completed 
            ? 50 
            : Math.floor(progressPercentage / 2)
        },
        completedAt: progressData.completed ? new Date() : null,
        updatedAt: new Date()
      }
    });
    
    // If story is completed, award XP
    if (progressData.completed) {
      await prisma.$transaction([
        // Update user language XP
        prisma.userLanguage.updateMany({
          where: {
            userId,
            languageId: story.languageId
          },
          data: {
            xp: { increment: 50 },
            studyTime: { increment: progressData.timeSpent || 0 }
          }
        }),
        
        // Update total user XP
        prisma.user.update({
          where: { id: userId },
          data: {
            totalXp: { increment: 50 }
          }
        })
      ]);
    }
    
    return updatedProgress;
  }
  
  static async getStoryProgress(userId: number, storySlug: string) {
    const story = await prisma.story.findUnique({
      where: { slug: storySlug }
    });
    
    if (!story) return null;
    
    return await prisma.storyProgress.findUnique({
      where: {
        userId_storyId: {
          userId,
          storyId: story.id
        }
      }
    });
  }
  
  static async getRecommendedStories(userId: number, languageId: number, limit = 5) {
    // Get user's current level
    const userLanguage = await prisma.userLanguage.findUnique({
      where: { userId_languageId: { userId, languageId } }
    });
    
    if (!userLanguage) return [];
    
    // Get stories slightly above current level for challenge
    const stories = await prisma.story.findMany({
      where: {
        languageId,
        level: {
          in: [userLanguage.level, this.getNextLevel(userLanguage.level)]
        }
      },
      include: {
        progress: {
          where: { userId }
        }
      },
      orderBy: { createdAt: 'desc' },
      take: limit
    });
    
    return stories.filter(story => !story.progress?.[0]?.completed);
  }
  
  private static getNextLevel(currentLevel: string): string {
    const levels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
    const currentIndex = levels.indexOf(currentLevel);
    return currentIndex < levels.length - 1 ? levels[currentIndex + 1] : currentLevel;
  }
}