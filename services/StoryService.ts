import { PrismaClient } from '@/lib/generated/prisma/client';

const prisma = new PrismaClient();

export class StoryService {
  static async getAllStories(filters: {
    level?: string;
    difficulty?: string;
    languageId?: number;
    limit?: number;
    offset?: number;
  }) {
    const {
      level,
      difficulty,
      languageId = 1,
      limit = 20,
      offset = 0
    } = filters;
    
    const where: any = { languageId };
    
    if (level) where.level = level;
    if (difficulty) where.difficulty = difficulty;
    
    const stories = await prisma.story.findMany({
      where,
      include: {
        _count: {
          vocabLinks: true,
          grammarLinks: true
        }
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset
    });
    
    const totalCount = await prisma.story.count({ where });
    
    return { stories, totalCount };
  }
  
  static async getStoryBySlug(slug: string, userId?: number) {
    const story = await prisma.story.findUnique({
      where: { slug },
      include: {
        language: true,
        vocabLinks: {
          include: {
            vocab: userId ? {
              include: {
                progress: {
                  where: { userId }
                }
              }
            } : false
          }
        },
        grammarLinks: {
          include: {
            grammar: userId ? {
              include: {
                progress: {
                  where: { userId }
                }
              }
            } : false
          }
        },
        quizzes: true,
        progress: userId ? {
          where: { userId },
          take: 1
        } : false,
        bookmarks: userId ? {
          where: { userId },
          take: 1
        } : false
      }
    });

    if (!story) return null;

    return {
      ...story,
      vocabulary: story.vocabLinks.map(link => ({
        ...link.vocab,
        userProgress: link.vocab.progress?.[0] || null
      })),
      grammarPoints: story.grammarLinks.map(link => ({
        ...link.grammar,
        userProgress: link.grammar.progress?.[0] || null
      })),
      userProgress: story.progress?.[0] || null,
      userBookmark: story.bookmarks?.[0] || null,
      comments: [] // No storyComment model exists yet, return empty array
    };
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