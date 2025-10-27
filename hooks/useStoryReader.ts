'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { stories } from '@/mock/stories';
import { storyContent } from '@/mock/storyContent';
import { quizzes } from '@/mock/quiz';
import { Story, QuizQuestion, DictionaryEntry } from '@/types/story';

export function useDictionary() {
  return useCallback((word: string): DictionaryEntry | undefined => {
    return (dictionary as Record<string, DictionaryEntry>)[word];
  }, []);
}

export function useFontSize(defaultSize = 16) {
  const [fontSize, setFontSize] = useState(defaultSize);

  useEffect(() => {
    const saved = localStorage.getItem('storyFontSize');
    if (saved) setFontSize(parseInt(saved, 10));
  }, []);

  const increase = useCallback(() => {
    setFontSize((prev) => {
      const next = Math.min(prev + 2, 24);
      localStorage.setItem('storyFontSize', next.toString());
      return next;
    });
  }, []);

  const decrease = useCallback(() => {
    setFontSize((prev) => {
      const next = Math.max(prev - 2, 12);
      localStorage.setItem('storyFontSize', next.toString());
      return next;
    });
  }, []);

  return { fontSize, increase, decrease };
}

export function useQuiz(
  quiz: QuizQuestion[] | null,
  onComplete: (score: number, total: number) => void
) {
  const [answered, setAnswered] = useState<Record<number, boolean>>({});
  const [score, setScore] = useState(0);

  const handleAnswer = useCallback(
    (qIndex: number, selectedIdx: number) => {
      if (!quiz || answered[qIndex]) return;

      const isCorrect = selectedIdx === quiz[qIndex].correct;
      if (isCorrect) setScore((prev) => prev + 1);
      setAnswered((prev) => ({ ...prev, [qIndex]: true }));

      const total = quiz.length;
      if (Object.keys(answered).length === total - 1) {
        setTimeout(() => onComplete(score + (isCorrect ? 1 : 0), total), 500);
      }
    },
    [quiz, answered, onComplete, score]
  );

  return { answered, score, handleAnswer };
}

export function useStoryData(id: string) {
  const [isLoading, setIsLoading] = useState(true);
  const [story, setStory] = useState<Story | null>(null);
  const [content, setContent] = useState<string>('');
  const [quiz, setQuiz] = useState<QuizQuestion[] | null>(null);

  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => {
      const foundStory = stories.find((s) => s.id === id);
      const foundContent = storyContent[id];
      const foundQuiz = quizzes[id];

      if (foundStory && foundContent) {
        setStory(foundStory);
        setContent(foundContent);
        setQuiz(foundQuiz || null);
      } else {
        setStory(null);
      }
      setIsLoading(false);
    }, 400);

    return () => clearTimeout(timer);
  }, [id]);

  return { isLoading, story, content, quiz };
}