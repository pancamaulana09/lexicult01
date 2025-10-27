import { useState } from 'react';

export function useStoryQuiz(storySlug: string) {
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{
    score: number;
    total: number;
    xpEarned: number;
  } | null>(null);
  
  const submitAnswers = async (answers: Array<{
    quizId: string;
    userAnswer: string;
    correct: boolean;
  }>) => {
    setSubmitting(true);
    try {
      const response = await fetch(`/api/stories/${storySlug}/quiz`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ answers })
      });
      
      const data = await response.json();
      setResult(data);
      return data;
    } catch (error) {
      console.error('Failed to submit quiz:', error);
      throw error;
    } finally {
      setSubmitting(false);
    }
  };
  
  return {
    submitting,
    result,
    submitAnswers
  };
}