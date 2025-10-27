// services/quizService.ts
import prisma from '@/lib/prisma';
import { Quiz, QuizQuestion, QuizAttempt, QuizProgress } from '@/types/quiz';
import { getCurrentUser } from '@/lib/auth';

export const getQuizData = async (quizId: string) => {
  try {
    const user = await getCurrentUser();
    if (!user) throw new Error('Unauthorized');

    // Get quiz with questions
    const quiz = await prisma.grammarQuiz.findUnique({
      where: { id: quizId },
      include: {
        topic: {
          select: {
            title: true,
            level: true,
            difficulty: true,
          },
        },
        questions: {
          include: {
            attempts: {
              where: { userId: user.id },
              orderBy: { createdAt: 'desc' },
              take: 1,
            },
          },
          orderBy: { order: 'asc' },
        },
        progress: {
          where: { userId: user.id },
          take: 1,
        },
      },
    });

    if (!quiz) throw new Error('Quiz not found');

    // Transform to our Quiz interface
    const transformedQuiz: Quiz = {
      id: quiz.id,
      title: quiz.title,
      description: quiz.description || '',
      level: quiz.topic.level,
      difficulty: quiz.topic.difficulty,
      questions: quiz.questions.map(q => ({
        id: q.id,
        question: q.question,
        options: q.options,
        answer: q.answer,
        hint: q.hint || undefined,
        explanation: q.explanation || undefined,
        difficulty: q.difficulty || 'MEDIUM',
        timeLimit: q.timeLimit || undefined,
        type: 'MULTIPLE_CHOICE' as const,
      })),
      timeLimit: undefined, // Could be added to schema later
      passingScore: 70, // Default passing score
      maxAttempts: 3,
      createdAt: quiz.createdAt,
      updatedAt: quiz.updatedAt,
    };

    // Get user streak
    const userStreak = await getUserStreak(user.id);

    return {
      quiz: transformedQuiz,
      questions: transformedQuiz.questions,
      userStreak,
      progress: quiz.progress[0] || null,
    };
  } catch (error) {
    console.error('[QUIZ_SERVICE_ERROR]', error);
    throw error;
  }
};

export const submitQuizAnswer = async (data: {
  quizId: string;
  questionId: string;
  answer: string;
  timeSpent: number;
}) => {
  try {
    const user = await getCurrentUser();
    if (!user) throw new Error('Unauthorized');

    const question = await prisma.grammarQuestion.findUnique({
      where: { id: data.questionId },
      select: { answer: true, quizId: true },
    });

    if (!question) throw new Error('Question not found');

    const isCorrect = question.answer === data.answer;

    // Create attempt log
    await prisma.grammarAttemptLog.create({
      data: {
        userId: user.id,
        questionId: data.questionId,
        correct: isCorrect,
        answer: data.answer,
      },
    });

    // Update or create progress
    const existingProgress = await prisma.grammarProgress.findUnique({
      where: {
        userId_grammarId: {
          userId: user.id,
          grammarId: question.quizId,
        },
      },
    });

    if (existingProgress) {
      const newAttempts = existingProgress.attempts + 1;
      const newScore = isCorrect
        ? Math.min(100, existingProgress.score + Math.max(1, 100 / newAttempts))
        : existingProgress.score;

      await prisma.grammarProgress.update({
        where: {
          userId_grammarId: {
            userId: user.id,
            grammarId: question.quizId,
          },
        },
        data: {
          score: newScore,
          attempts: newAttempts,
          lastReviewedAt: new Date(),
          completed: newScore >= 70,
          completedAt: newScore >= 70 ? new Date() : null,
        },
      });
    } else {
      await prisma.grammarProgress.create({
        data: {
          userId: user.id,
          grammarId: question.quizId,
          score: isCorrect ? 100 : 0,
          attempts: 1,
          xpEarned: isCorrect ? 10 : 0,
          lastReviewedAt: new Date(),
          completed: isCorrect,
          completedAt: isCorrect ? new Date() : null,
        },
      });
    }

    return { isCorrect, xpEarned: isCorrect ? 10 : 0 };
  } catch (error) {
    console.error('[SUBMIT_ANSWER_ERROR]', error);
    throw error;
  }
};

export const completeQuizAttempt = async (data: {
  quizId: string;
  answers: Record<string, string>;
  timeSpent: number;
}) => {
  try {
    const user = await getCurrentUser();
    if (!user) throw new Error('Unauthorized');

    const quiz = await prisma.grammarQuiz.findUnique({
      where: { id: data.quizId },
      include: {
        questions: true,
        progress: {
          where: { userId: user.id },
          take: 1,
        },
      },
    });

    if (!quiz) throw new Error('Quiz not found');

    // Calculate score
    let correctAnswers = 0;
    const totalQuestions = quiz.questions.length;

    for (const question of quiz.questions) {
      const userAnswer = data.answers[question.id];
      if (userAnswer === question.answer) {
        correctAnswers++;
      }
    }

    const score = Math.round((correctAnswers / totalQuestions) * 100);
    const xpEarned = correctAnswers * 10; // 10 XP per correct answer

    // Update user XP and streak
    const currentStreak = await getUserStreak(user.id);
    const newStreak = score >= 70 ? currentStreak + 1 : 0;

    await prisma.user.update({
      where: { id: user.id },
      data: {
        totalXp: { increment: xpEarned },
        totalStreak: newStreak,
        longestStreak: Math.max(user.longestStreak, newStreak),
        studyTime: { increment: Math.floor(data.timeSpent / 1000) },
      },
    });

    // Update quiz progress
    const existingProgress = quiz.progress[0];
    if (existingProgress) {
      await prisma.grammarQuizProgress.update({
        where: {
          userId_quizId: {
            userId: user.id,
            quizId: data.quizId,
          },
        },
        data: {
          score,
          completed: true,
          attempts: { increment: 1 },
          xpEarned: { increment: xpEarned },
          completedAt: new Date(),
        },
      });
    } else {
      await prisma.grammarQuizProgress.create({
        data: {
          userId: user.id,
          quizId: data.quizId,
          score,
          completed: true,
          attempts: 1,
          xpEarned,
          completedAt: new Date(),
        },
      });
    }

    // Calculate next review date using SRS
    const nextReviewAt = calculateNextReview(score, newStreak);

    return {
      score,
      xpEarned,
      correctAnswers,
      totalQuestions,
      nextReviewAt,
      streak: newStreak,
    };
  } catch (error) {
    console.error('[COMPLETE_QUIZ_ERROR]', error);
    throw error;
  }
};

const getUserStreak = async (userId: number): Promise<number> => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { totalStreak: true },
    });
    return user?.totalStreak || 0;
  } catch (error) {
    console.error('[GET_STREAK_ERROR]', error);
    return 0;
  }
};

const calculateNextReview = (score: number, streak: number): Date => {
  // Simple SRS algorithm
  const intervals = [1, 3, 7, 14, 30, 60]; // Days
  const intervalIndex = Math.min(streak, intervals.length - 1);
  const days = score >= 80 ? intervals[intervalIndex] : 1;

  const nextReview = new Date();
  nextReview.setDate(nextReview.getDate() + days);
  return nextReview;
};