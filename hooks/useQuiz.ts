// hooks/useQuiz.ts
import { useState, useEffect, useCallback } from 'react';
import useSWR from 'swr';
import { Quiz, QuizQuestion, QuizSession } from '@/types/quiz';
import { submitQuizAnswer, completeQuizAttempt } from '@/services/quizService';

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export const useQuiz = (quizId: string) => {
  const [session, setSession] = useState<QuizSession | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);

  // Fetch quiz data
  const { data, error, isLoading, mutate } = useSWR(
    quizId ? `/api/quiz/${quizId}` : null,
    fetcher,
    {
      revalidateOnFocus: false,
      dedupingInterval: 30000,
    }
  );

  // Initialize session when data loads
  useEffect(() => {
    if (data?.quiz && data?.questions && !session) {
      const quizTimeLimit = data.quiz.timeLimit || 1800; // 30 minutes default
      setSession({
        quiz: data.quiz,
        questions: data.questions,
        currentQuestionIndex: 0,
        answers: {},
        timeRemaining: quizTimeLimit,
        isCompleted: false,
        score: 0,
        streak: data.userStreak || 0,
        xpEarned: 0,
        startTime: new Date(),
      });
      setTimeRemaining(quizTimeLimit);
    }
  }, [data, session]);

  // Timer countdown
  useEffect(() => {
    if (timeRemaining > 0 && !isCompleted) {
      const timer = setTimeout(() => {
        setTimeRemaining(prev => prev - 1);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [timeRemaining, isCompleted]);

  const submitAnswer = useCallback(async (answer: string) => {
    if (!session) return;

    const currentQuestion = session.questions[session.currentQuestionIndex];
    const newAnswers = { ...answers, [currentQuestion.id]: answer };
    setAnswers(newAnswers);

    // Update session
    setSession(prev => prev ? {
      ...prev,
      answers: newAnswers,
    } : null);

    // Submit to API for progress tracking
    try {
      await fetch('/api/quiz/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'answer',
          quizId,
          questionId: currentQuestion.id,
          answer,
          timeSpent: Date.now() - session.startTime.getTime(),
        }),
      });
    } catch (error) {
      console.error('Failed to submit answer:', error);
    }
  }, [session, answers, quizId]);

  const nextQuestion = useCallback(() => {
    if (!session) return;

    setSession(prev => prev ? {
      ...prev,
      currentQuestionIndex: Math.min(prev.currentQuestionIndex + 1, prev.questions.length - 1),
    } : null);
  }, [session]);

  const previousQuestion = useCallback(() => {
    if (!session) return;

    setSession(prev => prev ? {
      ...prev,
      currentQuestionIndex: Math.max(prev.currentQuestionIndex - 1, 0),
    } : null);
  }, [session]);

  const completeQuiz = useCallback(async () => {
    if (!session) return;

    try {
      const response = await fetch('/api/quiz/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'complete',
          quizId,
          answers,
          timeSpent: Date.now() - session.startTime.getTime(),
        }),
      });

      const result = await response.json();

      setSession(prev => prev ? {
        ...prev,
        isCompleted: true,
        score: result.score,
        xpEarned: result.xpEarned,
        nextReviewAt: result.nextReviewAt,
      } : null);

      setIsCompleted(true);
    } catch (error) {
      console.error('Failed to complete quiz:', error);
    }
  }, [session, answers, quizId]);

  const resetQuiz = useCallback(() => {
    setSession(null);
    setAnswers({});
    setIsCompleted(false);
    setTimeRemaining(0);
    mutate(); // Refetch data
  }, [mutate]);

  return {
    quiz: session?.quiz || null,
    questions: session?.questions || [],
    currentQuestionIndex: session?.currentQuestionIndex || 0,
    answers,
    timeRemaining,
    isLoading,
    error: error?.message || null,
    isCompleted,
    score: session?.score || 0,
    streak: session?.streak || 0,
    xpEarned: session?.xpEarned || 0,
    nextReviewAt: session?.nextReviewAt,
    submitAnswer,
    nextQuestion,
    previousQuestion,
    completeQuiz,
    resetQuiz,
  };
};