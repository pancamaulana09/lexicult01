import { PrismaClient } from '@/lib/generated/prisma/client';

const prisma = new PrismaClient();

export class StoryQuizService {
  static async submitQuizAnswers(
    userId: number,
    storySlug: string,
    answers: Array<{ quizId: string; userAnswer: string; correct: boolean }>
  ) {
    const story = await prisma.story.findUnique({
      where: { slug: storySlug }
    });
    
    if (!story) throw new Error('Story not found');
    
    let correctAnswers = 0;
    let xpEarned = 0;
    const attemptLogs = [];
    
    for (const answer of answers) {
      const correct = Boolean(answer.correct);
      if (correct) {
        correctAnswers++;
        xpEarned += 20; // 20 XP per correct answer
      }
      
      attemptLogs.push({
        userId,
        storyQuizId: answer.quizId,
        correct,
        answer: answer.userAnswer
      });
    }
    
    await prisma.$transaction([
      // Update story progress
      prisma.storyProgress.upsert({
        where: {
          userId_storyId: {
            userId,
            storyId: story.id
          }
        },
        create: {
          userId,
          storyId: story.id,
          score: correctAnswers,
          attempts: 1,
          xpEarned,
          correctCount: correctAnswers,
          incorrectCount: answers.length - correctAnswers,
          completed: correctAnswers === answers.length,
          completedAt: correctAnswers === answers.length ? new Date() : null
        },
        update: {
          score: { increment: correctAnswers },
          attempts: { increment: 1 },
          xpEarned: { increment: xpEarned },
          correctCount: { increment: correctAnswers },
          incorrectCount: { increment: answers.length - correctAnswers },
          completed: correctAnswers === answers.length,
          completedAt: correctAnswers === answers.length ? new Date() : null,
          updatedAt: new Date()
        }
      }),
      
      // Update user language XP
      prisma.userLanguage.updateMany({
        where: {
          userId,
          languageId: story.languageId
        },
        data: {
          xp: { increment: xpEarned }
        }
      }),
      
      // Update total user XP
      prisma.user.update({
        where: { id: userId },
        data: {
          totalXp: { increment: xpEarned }
        }
      }),
      
      // Insert attempt logs
      prisma.storyAttemptLog.createMany({
        data: attemptLogs
      })
    ]);
    
    return {
      score: correctAnswers,
      total: answers.length,
      xpEarned
    };
  }
  
  static calculateQuizXP(questions: number, correctAnswers: number): number {
    // Base 20 XP per correct answer
    return correctAnswers * 20;
  }
}