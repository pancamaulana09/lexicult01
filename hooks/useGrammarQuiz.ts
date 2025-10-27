import React from 'react';
import useSWR, { mutate } from 'swr';
import { QuizForTopic } from '@/services/grammarService';

const fetcher = (url: string) => fetch(url).then((res) => {
  if (!res.ok) throw new Error('Failed to fetch quiz data');
  return res.json();
});

interface UseGrammarQuizOptions {
  topicId: string;
  userId: number;
}

interface QuizSubmissionResult {
  success: boolean;
  quizId: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  xpEarned: number;
  topicCompleted?: boolean;
  quizProgress: any;
}

interface QuizState {
  questions: any[];
  answers: Record<string, string>;
  currentQuestionIndex: number;
  isCompleted: boolean;
  timeRemaining?: number;
  startTime?: Date;
}

export function useGrammarQuiz({ topicId, userId }: UseGrammarQuizOptions) {
  const { data, error, isLoading, mutate: mutateQuiz } = useSWR<{
    topicId: string;
    topicTitle: string;
    quizzes: QuizForTopic[];
  }>(
    topicId ? `/api/grammar/quiz/${topicId}` : null,
    fetcher,
    {
      revalidateOnFocus: false,
      dedupingInterval: 30000, // 30s cache
      errorRetryCount: 3,
      refreshInterval: 60000, // Refresh every minute for progress updates
    }
  );

  const [quizState, setQuizState] = React.useState<QuizState>({
    questions: [],
    answers: {},
    currentQuestionIndex: 0,
    isCompleted: false,
  });

  // Initialize quiz state when data loads
  React.useEffect(() => {
    if (data?.quizzes?.[0]?.questions && quizState.questions.length === 0) {
      setQuizState({
        questions: data.quizzes[0].questions,
        answers: {},
        currentQuestionIndex: 0,
        isCompleted: false,
        timeRemaining: undefined, // No time limit for now
        startTime: new Date(),
      });
    }
  }, [data, quizState.questions.length]);

  // Timer countdown
  React.useEffect(() => {
    if (quizState.timeRemaining && quizState.timeRemaining > 0 && !quizState.isCompleted) {
      const timer = setTimeout(() => {
        setQuizState(prev => ({
          ...prev,
          timeRemaining: prev.timeRemaining! - 1,
        }));
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [quizState.timeRemaining, quizState.isCompleted]);

  const submitAnswer = async (questionId: string, answer: string) => {
    setQuizState(prev => ({
      ...prev,
      answers: { ...prev.answers, [questionId]: answer },
    }));

    // Submit answer to API for real-time progress tracking
    try {
      await fetch('/api/grammar/quiz/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          quizId: data?.quizzes?.[0]?.id,
          answers: [{ questionId, answer }],
        }),
      });

      // Optimistically update quiz progress in cache
      mutateQuiz();
    } catch (error) {
      console.error('Failed to submit answer:', error);
      // Could implement retry logic here
    }
  };

  const nextQuestion = () => {
    setQuizState(prev => ({
      ...prev,
      currentQuestionIndex: Math.min(prev.currentQuestionIndex + 1, prev.questions.length - 1),
    }));
  };

  const previousQuestion = () => {
    setQuizState(prev => ({
      ...prev,
      currentQuestionIndex: Math.max(prev.currentQuestionIndex - 1, 0),
    }));
  };

  const submitQuiz = async (): Promise<QuizSubmissionResult | null> => {
    try {
      const response = await fetch('/api/grammar/quiz/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          quizId: data?.quizzes?.[0]?.id,
          answers: Object.entries(quizState.answers).map(([questionId, answer]) => ({
            questionId,
            answer,
          })),
        }),
      });

      if (!response.ok) throw new Error('Failed to submit quiz');

      const result: QuizSubmissionResult = await response.json();

      setQuizState(prev => ({
        ...prev,
        isCompleted: true,
      }));

      // Invalidate related caches for real-time updates
      mutate(`/api/grammar/stats?languageId=${data?.topicId}`);
      mutate(`/api/grammar/topics?languageId=${data?.topicId}`);
      mutateQuiz(); // Refresh quiz data

      return result;
    } catch (error) {
      console.error('Failed to submit quiz:', error);
      // Could implement retry logic or error recovery here
      return null;
    }
  };

  const resetQuiz = () => {
    setQuizState({
      questions: data?.quizzes?.[0]?.questions || [],
      answers: {},
      currentQuestionIndex: 0,
      isCompleted: false,
      timeRemaining: undefined,
      startTime: new Date(),
    });
    mutateQuiz(); // Refetch quiz data
  };

  return {
    quizzes: data?.quizzes || [],
    topicTitle: data?.topicTitle,
    questions: quizState.questions,
    currentQuestion: quizState.questions[quizState.currentQuestionIndex],
    currentQuestionIndex: quizState.currentQuestionIndex,
    answers: quizState.answers,
    timeRemaining: quizState.timeRemaining,
    isCompleted: quizState.isCompleted,
    isLoading,
    isError: !!error,
    error: error?.message,
    submitAnswer,
    nextQuestion,
    previousQuestion,
    submitQuiz,
    resetQuiz,
    mutate: mutateQuiz,
  };
}