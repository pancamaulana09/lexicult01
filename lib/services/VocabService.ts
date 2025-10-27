import { PrismaClient } from '../generated/prisma/client';
import { VocabWord, VocabProgress, Mode } from '../../types';
import { calculateNextReview } from './srs';

const prisma = new PrismaClient();

export class VocabService {
  static async getAllVocab(filters: {
    theme?: string;
    difficulty?: string;
    level?: string;
    languageId?: number;
  }, userId?: number): Promise<VocabWord[]> {
    const where: any = {};
    
    if (filters.languageId) {
      where.languageId = filters.languageId;
    }
    
    if (filters.difficulty) {
      where.difficulty = filters.difficulty;
    }
    
    if (filters.level) {
      where.level = filters.level;
    }
    
    if (filters.theme) {
      where.tags = {
        has: filters.theme
      };
    }
    
    const vocabWords = await prisma.vocabWord.findMany({
      where,
      include: userId ? {
        progress: {
          where: {
            userId
          }
        }
      } : false
    });
    
    return vocabWords.map(word => ({
      ...word,
      userProgress: word.progress?.[0] || undefined
    }));
  }
  
  static async getVocabById(id: string, userId?: number): Promise<VocabWord & { userProgress?: VocabProgress }> {
    const vocabWord = await prisma.vocabWord.findUnique({
      where: { id },
      include: userId ? {
        progress: {
          where: {
            userId
          }
        }
      } : false
    });
    
    if (!vocabWord) {
      throw new Error('Vocabulary word not found');
    }
    
    return {
      ...vocabWord,
      userProgress: vocabWord.progress?.[0] || undefined
    };
  }
  
  static async updateProgress(
    vocabId: string,
    userId: number,
    mode: Mode,
    answer: string,
    correct: boolean
  ): Promise<VocabProgress> {
    // Get current progress
    let progress = await prisma.vocabProgress.findUnique({
      where: {
        userId_vocabId: {
          userId,
          vocabId
        }
      }
    });
    
    // Create progress if it doesn't exist
    if (!progress) {
      progress = await prisma.vocabProgress.create({
        data: {
          userId,
          vocabId,
          score: 0,
          attempts: 0,
          correctCount: 0,
          incorrectCount: 0,
          xpEarned: 0,
          completed: false
        }
      });
    }
    
    // Update progress
    const updatedProgress = await prisma.vocabProgress.update({
      where: { id: progress.id },
      data: {
        attempts: progress.attempts + 1,
        correctCount: correct ? progress.correctCount + 1 : progress.correctCount,
        incorrectCount: correct ? progress.incorrectCount : progress.incorrectCount + 1,
        lastReviewedAt: new Date(),
        nextReviewAt: calculateNextReview(
          progress.strength || 1.0,
          progress.attempts + 1,
          correct
        ),
        strength: calculateStrength(
          progress.strength || 1.0,
          correct
        )
      }
    });
    
    // Log attempt
    await prisma.vocabAttemptLog.create({
      data: {
        userId,
        vocabId,
        mode,
        answer,
        correct
      }
    });
    
    return updatedProgress;
  }
  
  static async checkCompletion(
    vocabId: string,
    userId: number
  ): Promise<boolean> {
    const progress = await prisma.vocabProgress.findUnique({
      where: {
        userId_vocabId: {
          userId,
          vocabId
        }
      }
    });
    
    // Mark as completed if strength is high enough
    if (progress && progress.strength && progress.strength > 0.9) {
      await prisma.vocabProgress.update({
        where: { id: progress.id },
        data: {
          completed: true,
          completedAt: new Date()
        }
      });
      return true;
    }
    
    return false;
  }
}

function calculateStrength(currentStrength: number, correct: boolean): number {
  // Simple strength calculation - can be enhanced
  if (correct) {
    return Math.min(1.0, currentStrength + 0.1);
  } else {
    return Math.max(0.1, currentStrength - 0.2);
  }
}