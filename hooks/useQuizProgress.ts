// hooks/useQuizProgress.ts
import { useState, useCallback } from 'react';
import { QuizProgress } from '@/types/quiz';

export const useQuizProgress = (quizId: string) => {
  const [progress, setProgress] = useState<QuizProgress[]>([]);

  const updateProgress = useCallback((data: {
    questionId: string;
    answer: string;
    timeSpent: number;
  }) => {
    setProgress(prev => {
      const existingIndex = prev.findIndex(p => p.questionId === data.questionId);
      const newProgress: QuizProgress = {
        questionId: data.questionId,
        answer: data.answer,
        isCorrect: false, // Will be determined by API
        timeSpent: data.timeSpent,
        attempts: 1,
        lastAnsweredAt: new Date(),
        strength: 0.5, // Initial strength
      };

      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          answer: data.answer,
          timeSpent: data.timeSpent,
          attempts: updated[existingIndex].attempts + 1,
          lastAnsweredAt: new Date(),
        };
        return updated;
      } else {
        return [...prev, newProgress];
      }
    });
  }, []);

  const getProgressForQuestion = useCallback((questionId: string) => {
    return progress.find(p => p.questionId === questionId);
  }, [progress]);

  const getOverallProgress = useCallback(() => {
    const total = progress.length;
    const correct = progress.filter(p => p.isCorrect).length;
    const averageTime = progress.reduce((sum, p) => sum + p.timeSpent, 0) / total;

    return {
      totalQuestions: total,
      correctAnswers: correct,
      accuracy: total > 0 ? (correct / total) * 100 : 0,
      averageTimePerQuestion: averageTime || 0,
    };
  }, [progress]);

  return {
    progress,
    updateProgress,
    getProgressForQuestion,
    getOverallProgress,
  };
};