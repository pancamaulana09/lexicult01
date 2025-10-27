// app/dashboard/modules/quiz/page.tsx
'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  CheckCircle,
  XCircle,
  Clock,
  Trophy,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  Home,
  Target,
  Zap,
  BookOpen
} from 'lucide-react';
import { QuestionCard } from '@/components/quiz/QuestionCard';
import { QuizResults } from '@/components/quiz/QuizResults';
import { useQuiz } from '@/hooks/useQuiz';
import { useQuizProgress } from '@/hooks/useQuizProgress';

interface QuizPageProps {
  params: {
    slug: string;
  };
}

export default function QuizPage({ params }: QuizPageProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const quizId = searchParams.get('quizId') || params.slug;

  const {
    quiz,
    questions,
    currentQuestionIndex,
    answers,
    timeRemaining,
    isLoading,
    error,
    isCompleted,
    score,
    streak,
    xpEarned,
    nextReviewAt,
    submitAnswer,
    nextQuestion,
    previousQuestion,
    completeQuiz,
    resetQuiz
  } = useQuiz(quizId);

  const { progress, updateProgress } = useQuizProgress(quizId);

  const [showResults, setShowResults] = useState(false);
  const [startTime] = useState(Date.now());

  // Auto-submit when time runs out
  useEffect(() => {
    if (timeRemaining === 0 && !isCompleted) {
      handleCompleteQuiz();
    }
  }, [timeRemaining, isCompleted]);

  // Show results when quiz is completed
  useEffect(() => {
    if (isCompleted) {
      setShowResults(true);
    }
  }, [isCompleted]);

  const handleAnswerSelect = useCallback(async (answer: string) => {
    await submitAnswer(answer);
    updateProgress({
      questionId: questions[currentQuestionIndex]?.id,
      answer,
      timeSpent: Date.now() - startTime
    });
  }, [submitAnswer, updateProgress, questions, currentQuestionIndex, startTime]);

  const handleNext = useCallback(() => {
    if (currentQuestionIndex < questions.length - 1) {
      nextQuestion();
    } else {
      handleCompleteQuiz();
    }
  }, [currentQuestionIndex, questions.length, nextQuestion]);

  const handlePrevious = useCallback(() => {
    if (currentQuestionIndex > 0) {
      previousQuestion();
    }
  }, [currentQuestionIndex, previousQuestion]);

  const handleCompleteQuiz = useCallback(async () => {
    await completeQuiz();
    setShowResults(true);
  }, [completeQuiz]);

  const handleRestart = useCallback(() => {
    resetQuiz();
    setShowResults(false);
  }, [resetQuiz]);

  const handleBackToLessons = useCallback(() => {
    router.push('/dashboard/modules/grammar');
  }, [router]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900 dark:to-indigo-900">
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-8">
              <Skeleton className="h-8 w-64 mx-auto mb-4" />
              <Skeleton className="h-4 w-96 mx-auto" />
            </div>
            <Card>
              <CardContent className="p-8">
                <Skeleton className="h-64 w-full mb-6" />
                <div className="space-y-4">
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-pink-50 dark:from-red-900 dark:to-pink-900 flex items-center justify-center">
        <Card className="max-w-md mx-auto">
          <CardContent className="p-8 text-center">
            <XCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-red-700 dark:text-red-300 mb-2">
              Quiz Not Found
            </h2>
            <p className="text-red-600 dark:text-red-400 mb-6">
              {error}
            </p>
            <Button onClick={handleBackToLessons}>
              <Home className="h-4 w-4 mr-2" />
              Back to Lessons
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!quiz || !questions.length) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-slate-50 dark:from-gray-900 dark:to-slate-900 flex items-center justify-center">
        <Card className="max-w-md mx-auto">
          <CardContent className="p-8 text-center">
            <BookOpen className="h-16 w-16 text-gray-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-700 dark:text-gray-300 mb-2">
              No Questions Available
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              This quiz doesn't have any questions yet.
            </p>
            <Button onClick={handleBackToLessons}>
              <Home className="h-4 w-4 mr-2" />
              Back to Lessons
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const progressPercentage = ((currentQuestionIndex + 1) / questions.length) * 100;
  const isAnswered = answers[currentQuestionIndex] !== undefined;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900 dark:to-indigo-900">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-4">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleBackToLessons}
                  className="text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Lessons
                </Button>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                    <Target className="h-3 w-3 mr-1" />
                    {quiz.level}
                  </Badge>
                  <Badge variant="secondary" className="bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200">
                    <Zap className="h-3 w-3 mr-1" />
                    {quiz.difficulty}
                  </Badge>
                </div>
              </div>
              <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                <div className="flex items-center gap-1">
                  <Trophy className="h-4 w-4" />
                  Streak: {streak}
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  {Math.floor(timeRemaining / 60)}:{(timeRemaining % 60).toString().padStart(2, '0')}
                </div>
              </div>
            </div>

            <div className="mb-6">
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                {quiz.title}
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                {quiz.description}
              </p>
            </div>

            {/* Progress Bar */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Question {currentQuestionIndex + 1} of {questions.length}
                </span>
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {Math.round(progressPercentage)}% Complete
                </span>
              </div>
              <Progress value={progressPercentage} className="h-3" />
            </div>
          </div>

          {/* Quiz Content */}
          <AnimatePresence mode="wait">
            {!showResults ? (
              <motion.div
                key="quiz"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <QuestionCard
                  question={currentQuestion}
                  questionNumber={currentQuestionIndex + 1}
                  totalQuestions={questions.length}
                  selectedAnswer={answers[currentQuestionIndex]}
                  onAnswerSelect={handleAnswerSelect}
                  timeRemaining={timeRemaining}
                  isAnswered={isAnswered}
                />

                {/* Navigation */}
                <div className="flex items-center justify-between mt-8">
                  <Button
                    variant="outline"
                    onClick={handlePrevious}
                    disabled={currentQuestionIndex === 0}
                    className="flex items-center gap-2"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Previous
                  </Button>

                  <div className="flex items-center gap-2">
                    {isAnswered && (
                      <div className="flex items-center gap-1 text-sm text-green-600 dark:text-green-400">
                        <CheckCircle className="h-4 w-4" />
                        Answered
                      </div>
                    )}
                  </div>

                  <Button
                    onClick={handleNext}
                    disabled={!isAnswered}
                    className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
                  >
                    {currentQuestionIndex === questions.length - 1 ? (
                      <>
                        Complete Quiz
                        <Trophy className="h-4 w-4 ml-2" />
                      </>
                    ) : (
                      <>
                        Next
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </>
                    )}
                  </Button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="results"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
              >
                <QuizResults
                  quiz={quiz}
                  score={score}
                  totalQuestions={questions.length}
                  xpEarned={xpEarned}
                  streak={streak}
                  timeSpent={Date.now() - startTime}
                  answers={answers}
                  questions={questions}
                  nextReviewAt={nextReviewAt}
                  onRestart={handleRestart}
                  onBackToLessons={handleBackToLessons}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}