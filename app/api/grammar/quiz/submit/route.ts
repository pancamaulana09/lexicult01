// app/api/grammar/quiz/submit/route.ts
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

interface QuizSubmission {
  quizId: string;
  answers: Record<string, string>; // questionId -> selectedAnswer
}

export async function POST(request: Request) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body: QuizSubmission = await request.json();
    const { quizId, answers } = body;

    // Validate input
    if (!quizId || typeof quizId !== 'string') {
      return NextResponse.json({ error: "Invalid quiz ID" }, { status: 400 });
    }

    if (!answers || typeof answers !== 'object') {
      return NextResponse.json({ error: "Invalid answers format" }, { status: 400 });
    }

    // Get user
    const dbUser = await prisma.user.findUnique({
      where: { clerkId },
      select: { id: true }
    });

    if (!dbUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Get quiz with questions
    const quiz = await prisma.grammarQuiz.findUnique({
      where: { id: quizId },
      include: {
        questions: {
          orderBy: { order: 'asc' }
        },
        topic: {
          select: { id: true, title: true }
        }
      }
    });

    if (!quiz) {
      return NextResponse.json({ error: "Quiz not found" }, { status: 404 });
    }

    // Validate that all questions have answers
    const questionIds = quiz.questions.map(q => q.id);
    const providedAnswerIds = Object.keys(answers);

    if (questionIds.length !== providedAnswerIds.length ||
        !questionIds.every(id => providedAnswerIds.includes(id))) {
      return NextResponse.json({ error: "All questions must be answered" }, { status: 400 });
    }

    // Process answers and calculate score
    let correctCount = 0;
    const attemptLogs = [];

    for (const question of quiz.questions) {
      const userAnswer = answers[question.id];
      const isCorrect = userAnswer === question.answer;

      if (isCorrect) {
        correctCount++;
      }

      attemptLogs.push({
        userId: dbUser.id,
        questionId: question.id,
        correct: isCorrect,
        answer: userAnswer
      });
    }

    const score = Math.round((correctCount / quiz.questions.length) * 100);
    const xpEarned = correctCount * 10; // 10 XP per correct answer

    // Use transaction to ensure data consistency
    const result = await prisma.$transaction(async (tx) => {
      // Create attempt logs
      await tx.grammarAttemptLog.createMany({
        data: attemptLogs
      });

      // Update or create quiz progress
      const existingProgress = await tx.grammarQuizProgress.findUnique({
        where: {
          userId_quizId: {
            userId: dbUser.id,
            quizId
          }
        }
      });

      let quizProgress;
      if (existingProgress) {
        // Update existing progress
        quizProgress = await tx.grammarQuizProgress.update({
          where: {
            userId_quizId: {
              userId: dbUser.id,
              quizId
            }
          },
          data: {
            score: Math.max(existingProgress.score, score), // Keep best score
            completed: true,
            attempts: existingProgress.attempts + 1,
            xpEarned: existingProgress.xpEarned + xpEarned,
            completedAt: new Date()
          }
        });
      } else {
        // Create new progress
        quizProgress = await tx.grammarQuizProgress.create({
          data: {
            userId: dbUser.id,
            quizId,
            score,
            completed: true,
            attempts: 1,
            xpEarned,
            completedAt: new Date()
          }
        });
      }

      // Update user XP
      await tx.user.update({
        where: { id: dbUser.id },
        data: {
          totalXp: {
            increment: xpEarned
          }
        }
      });

      // Check if all quizzes for the topic are completed
      const totalQuizzes = await tx.grammarQuiz.count({
        where: { topicId: quiz.topicId }
      });

      const completedQuizzes = await tx.grammarQuizProgress.count({
        where: {
          userId: dbUser.id,
          quiz: { topicId: quiz.topicId },
          completed: true
        }
      });

      // If all quizzes completed, mark topic as completed
      if (totalQuizzes === completedQuizzes) {
        const existingTopicProgress = await tx.grammarProgress.findUnique({
          where: {
            userId_grammarId: {
              userId: dbUser.id,
              grammarId: quiz.topicId
            }
          }
        });

        if (!existingTopicProgress) {
          await tx.grammarProgress.create({
            data: {
              userId: dbUser.id,
              grammarId: quiz.topicId,
              score: 100,
              completed: true,
              attempts: 1,
              xpEarned: 50, // Bonus XP for completing topic
              completedAt: new Date()
            }
          });

          // Add bonus XP to user
          await tx.user.update({
            where: { id: dbUser.id },
            data: {
              totalXp: {
                increment: 50
              }
            }
          });
        }
      }

      return {
        quizProgress,
        score,
        correctCount,
        totalQuestions: quiz.questions.length,
        xpEarned,
        topicCompleted: totalQuizzes === completedQuizzes
      };
    });

    return NextResponse.json({
      success: true,
      quizId,
      score: result.score,
      correctCount: result.correctCount,
      totalQuestions: result.totalQuestions,
      xpEarned: result.xpEarned,
      topicCompleted: result.topicCompleted,
      quizProgress: result.quizProgress
    });
  } catch (error) {
    console.error("Error submitting quiz:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}