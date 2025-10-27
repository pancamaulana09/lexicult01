// components/quiz/QuestionCard.tsx
'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  CheckCircle,
  XCircle,
  Clock,
  Lightbulb,
  Volume2,
  HelpCircle,
  Zap
} from 'lucide-react';
import { QuizQuestion } from '@/types/quiz';

interface QuestionCardProps {
  question: QuizQuestion;
  questionNumber: number;
  totalQuestions: number;
  selectedAnswer: string | undefined;
  onAnswerSelect: (answer: string) => void;
  timeRemaining: number;
  isAnswered: boolean;
}

export const QuestionCard = ({
  question,
  questionNumber,
  totalQuestions,
  selectedAnswer,
  onAnswerSelect,
  timeRemaining,
  isAnswered,
}: QuestionCardProps) => {
  const [showHint, setShowHint] = useState(false);
  const [timeProgress, setTimeProgress] = useState(100);

  // Calculate time progress
  useEffect(() => {
    if (question.timeLimit) {
      const progress = (timeRemaining / question.timeLimit) * 100;
      setTimeProgress(Math.max(0, progress));
    }
  }, [timeRemaining, question.timeLimit]);

  const getDifficultyColor = (difficulty?: string) => {
    switch (difficulty) {
      case 'EASY': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'MEDIUM': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'HARD': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const getDifficultyIcon = (difficulty?: string) => {
    switch (difficulty) {
      case 'EASY': return '🟢';
      case 'MEDIUM': return '🟡';
      case 'HARD': return '🔴';
      default: return '⚪';
    }
  };

  const handleOptionClick = (option: string) => {
    if (!isAnswered) {
      onAnswerSelect(option);
    }
  };

  const isCorrectAnswer = (option: string) => {
    return isAnswered && option === question.answer;
  };

  const isWrongAnswer = (option: string) => {
    return isAnswered && option === selectedAnswer && option !== question.answer;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="w-full max-w-4xl mx-auto bg-gradient-to-br from-white to-blue-50 dark:from-gray-900 dark:to-blue-950 border-2 border-blue-200 dark:border-blue-800">
        <CardHeader className="pb-4">
          {/* Question Header */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Badge variant="secondary" className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                Question {questionNumber} of {totalQuestions}
              </Badge>
              {question.difficulty && (
                <Badge className={getDifficultyColor(question.difficulty)}>
                  {getDifficultyIcon(question.difficulty)} {question.difficulty}
                </Badge>
              )}
            </div>

            {/* Time Remaining */}
            {question.timeLimit && (
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-gray-500" />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {Math.floor(timeRemaining / 60)}:{(timeRemaining % 60).toString().padStart(2, '0')}
                </span>
                <div className="w-20">
                  <Progress
                    value={timeProgress}
                    className={`h-2 ${timeProgress < 25 ? 'text-red-500' : timeProgress < 50 ? 'text-yellow-500' : 'text-green-500'}`}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Question Text */}
          <div className="space-y-4">
            <h2 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white leading-relaxed">
              {question.question}
            </h2>

            {/* Hint Button */}
            {question.hint && !isAnswered && (
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowHint(!showHint)}
                  className="flex items-center gap-2"
                >
                  <Lightbulb className="h-4 w-4" />
                  {showHint ? 'Hide Hint' : 'Show Hint'}
                </Button>
              </div>
            )}

            {/* Hint Display */}
            <AnimatePresence>
              {showHint && question.hint && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 rounded-lg p-4"
                >
                  <div className="flex items-start gap-2">
                    <HelpCircle className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                    <p className="text-blue-800 dark:text-blue-200 text-sm">
                      {question.hint}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </CardHeader>

        <CardContent className="pt-0">
          {/* Answer Options */}
          <div className="space-y-3">
            {question.options.map((option, index) => (
              <motion.button
                key={index}
                onClick={() => handleOptionClick(option)}
                disabled={isAnswered}
                className={`
                  w-full p-4 text-left rounded-xl border-2 transition-all duration-200
                  ${isAnswered
                    ? isCorrectAnswer(option)
                      ? 'bg-green-50 border-green-500 dark:bg-green-950 dark:border-green-500'
                      : isWrongAnswer(option)
                      ? 'bg-red-50 border-red-500 dark:bg-red-950 dark:border-red-500'
                      : 'bg-gray-50 border-gray-200 dark:bg-gray-800 dark:border-gray-700'
                    : selectedAnswer === option
                    ? 'bg-blue-50 border-blue-500 dark:bg-blue-950 dark:border-blue-500'
                    : 'bg-white border-gray-200 hover:border-blue-300 hover:bg-blue-50 dark:bg-gray-800 dark:border-gray-700 dark:hover:border-blue-500 dark:hover:bg-blue-950'
                  }
                  ${isAnswered ? 'cursor-default' : 'cursor-pointer hover:scale-[1.02] active:scale-[0.98]'}
                `}
                whileHover={!isAnswered ? { scale: 1.01 } : {}}
                whileTap={!isAnswered ? { scale: 0.99 } : {}}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {/* Option Letter */}
                    <div className={`
                      w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold
                      ${isAnswered
                        ? isCorrectAnswer(option)
                          ? 'bg-green-500 text-white'
                          : isWrongAnswer(option)
                          ? 'bg-red-500 text-white'
                          : 'bg-gray-200 text-gray-600 dark:bg-gray-700 dark:text-gray-400'
                        : selectedAnswer === option
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-200 text-gray-600 dark:bg-gray-700 dark:text-gray-400'
                      }
                    `}>
                      {String.fromCharCode(65 + index)}
                    </div>

                    {/* Option Text */}
                    <span className={`
                      text-base md:text-lg
                      ${isAnswered
                        ? isCorrectAnswer(option)
                          ? 'text-green-800 dark:text-green-200 font-semibold'
                          : isWrongAnswer(option)
                          ? 'text-red-800 dark:text-red-200'
                          : 'text-gray-700 dark:text-gray-300'
                        : 'text-gray-900 dark:text-white'
                      }
                    `}>
                      {option}
                    </span>
                  </div>

                  {/* Status Icon */}
                  {isAnswered && (
                    <div className="flex-shrink-0">
                      {isCorrectAnswer(option) && (
                        <CheckCircle className="h-6 w-6 text-green-500" />
                      )}
                      {isWrongAnswer(option) && (
                        <XCircle className="h-6 w-6 text-red-500" />
                      )}
                    </div>
                  )}
                </div>
              </motion.button>
            ))}
          </div>

          {/* Explanation */}
          <AnimatePresence>
            {isAnswered && question.explanation && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950 dark:to-purple-950 border border-blue-200 dark:border-blue-800 rounded-lg"
              >
                <div className="flex items-start gap-3">
                  <Volume2 className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-1">
                      Explanation
                    </h4>
                    <p className="text-blue-800 dark:text-blue-200 text-sm leading-relaxed">
                      {question.explanation}
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </CardContent>
      </Card>
    </motion.div>
  );
};