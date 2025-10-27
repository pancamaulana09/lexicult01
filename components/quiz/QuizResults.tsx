// components/quiz/QuizResults.tsx
'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Trophy,
  Target,
  Clock,
  RotateCcw,
  Home,
  CheckCircle,
  XCircle,
  Zap,
  Calendar,
  Star,
  Award
} from 'lucide-react';
import { Quiz, QuizQuestion } from '@/types/quiz';

interface QuizResultsProps {
  quiz: Quiz;
  score: number;
  totalQuestions: number;
  xpEarned: number;
  streak: number;
  timeSpent: number;
  answers: Record<string, string>;
  questions: QuizQuestion[];
  nextReviewAt?: Date;
  onRestart: () => void;
  onBackToLessons: () => void;
}

export const QuizResults = ({
  quiz,
  score,
  totalQuestions,
  xpEarned,
  streak,
  timeSpent,
  answers,
  questions,
  nextReviewAt,
  onRestart,
  onBackToLessons,
}: QuizResultsProps) => {
  const [showDetailedResults, setShowDetailedResults] = useState(false);

  const correctAnswers = Object.entries(answers).filter(
    ([questionId, answer]) => {
      const question = questions.find(q => q.id === questionId);
      return question?.answer === answer;
    }
  ).length;

  const accuracy = Math.round((correctAnswers / totalQuestions) * 100);
  const averageTimePerQuestion = Math.round(timeSpent / totalQuestions / 1000);

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600 dark:text-green-400';
    if (score >= 70) return 'text-blue-600 dark:text-blue-400';
    if (score >= 50) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  const getScoreBadgeColor = (score: number) => {
    if (score >= 90) return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
    if (score >= 70) return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
    if (score >= 50) return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
    return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
  };

  const getPerformanceMessage = (score: number) => {
    if (score >= 90) return { message: "Outstanding! You're a grammar master!", icon: "🏆" };
    if (score >= 80) return { message: "Excellent work! Keep it up!", icon: "🌟" };
    if (score >= 70) return { message: "Good job! You're making great progress!", icon: "👍" };
    if (score >= 50) return { message: "Not bad! Keep practicing to improve!", icon: "💪" };
    return { message: "Keep practicing! You'll get better with time.", icon: "📚" };
  };

  const performance = getPerformanceMessage(score);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="w-full max-w-4xl mx-auto"
    >
      <Card className="bg-gradient-to-br from-white to-blue-50 dark:from-gray-900 dark:to-blue-950 border-2 border-blue-200 dark:border-blue-800">
        <CardHeader className="text-center pb-6">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="mx-auto mb-4"
          >
            <div className="text-6xl mb-2">{performance.icon}</div>
            <Trophy className="h-16 w-16 text-yellow-500 mx-auto" />
          </motion.div>

          <CardTitle className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Quiz Complete!
          </CardTitle>

          <p className="text-lg text-gray-600 dark:text-gray-400">
            {performance.message}
          </p>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Score Overview */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-center p-4 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900 rounded-lg border border-blue-200 dark:border-blue-800"
            >
              <Target className="h-8 w-8 text-blue-600 dark:text-blue-400 mx-auto mb-2" />
              <div className={`text-2xl font-bold ${getScoreColor(score)}`}>
                {score}%
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Score</div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-center p-4 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950 dark:to-green-900 rounded-lg border border-green-200 dark:border-green-800"
            >
              <CheckCircle className="h-8 w-8 text-green-600 dark:text-green-400 mx-auto mb-2" />
              <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                {correctAnswers}/{totalQuestions}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Correct</div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="text-center p-4 bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950 dark:to-purple-900 rounded-lg border border-purple-200 dark:border-purple-800"
            >
              <Zap className="h-8 w-8 text-purple-600 dark:text-purple-400 mx-auto mb-2" />
              <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                +{xpEarned}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">XP Earned</div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="text-center p-4 bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-950 dark:to-orange-900 rounded-lg border border-orange-200 dark:border-orange-800"
            >
              <Award className="h-8 w-8 text-orange-600 dark:text-orange-400 mx-auto mb-2" />
              <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                {streak}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Streak</div>
            </motion.div>
          </div>

          {/* Progress Bar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="space-y-2"
          >
            <div className="flex justify-between text-sm">
              <span className="text-gray-600 dark:text-gray-400">Your Progress</span>
              <span className={`font-medium ${getScoreColor(score)}`}>{score}%</span>
            </div>
            <Progress value={score} className="h-3" />
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-4"
          >
            <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <Clock className="h-5 w-5 text-gray-500" />
              <div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Time Spent</div>
                <div className="font-medium">{Math.floor(timeSpent / 60000)}:{((timeSpent / 1000) % 60).toString().padStart(2, '0')}</div>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <Target className="h-5 w-5 text-gray-500" />
              <div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Avg. Time/Question</div>
                <div className="font-medium">{averageTimePerQuestion}s</div>
              </div>
            </div>

            {nextReviewAt && (
              <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <Calendar className="h-5 w-5 text-gray-500" />
                <div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Next Review</div>
                  <div className="font-medium">{nextReviewAt.toLocaleDateString()}</div>
                </div>
              </div>
            )}
          </motion.div>

          {/* Performance Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9 }}
            className="text-center"
          >
            <Badge className={`text-lg px-4 py-2 ${getScoreBadgeColor(score)}`}>
              <Star className="h-4 w-4 mr-2" />
              {score >= 90 ? 'Grammar Master' :
               score >= 80 ? 'Advanced Learner' :
               score >= 70 ? 'Good Progress' :
               score >= 50 ? 'Keep Practicing' : 'Needs Practice'}
            </Badge>
          </motion.div>

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.0 }}
            className="flex flex-col sm:flex-row gap-4 justify-center pt-4"
          >
            <Button
              onClick={onRestart}
              variant="outline"
              className="flex items-center gap-2"
            >
              <RotateCcw className="h-4 w-4" />
              Try Again
            </Button>

            <Button
              onClick={() => setShowDetailedResults(!showDetailedResults)}
              variant="outline"
              className="flex items-center gap-2"
            >
              {showDetailedResults ? 'Hide' : 'Show'} Details
            </Button>

            <Button
              onClick={onBackToLessons}
              className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
            >
              <Home className="h-4 w-4" />
              Back to Lessons
            </Button>
          </motion.div>

          {/* Detailed Results */}
          <AnimatePresence>
            {showDetailedResults && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-4 pt-4 border-t border-gray-200 dark:border-gray-700"
              >
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Question Review
                </h3>

                <div className="space-y-3">
                  {questions.map((question, index) => {
                    const userAnswer = answers[question.id];
                    const isCorrect = userAnswer === question.answer;

                    return (
                      <div
                        key={question.id}
                        className={`p-4 rounded-lg border ${
                          isCorrect
                            ? 'bg-green-50 border-green-200 dark:bg-green-950 dark:border-green-800'
                            : 'bg-red-50 border-red-200 dark:bg-red-950 dark:border-red-800'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                            isCorrect
                              ? 'bg-green-500 text-white'
                              : 'bg-red-500 text-white'
                          }`}>
                            {index + 1}
                          </div>

                          <div className="flex-1">
                            <p className="font-medium text-gray-900 dark:text-white mb-2">
                              {question.question}
                            </p>

                            <div className="space-y-1 text-sm">
                              <p>
                                <span className="text-gray-600 dark:text-gray-400">Your answer: </span>
                                <span className={isCorrect ? 'text-green-700 dark:text-green-300' : 'text-red-700 dark:text-red-300'}>
                                  {userAnswer || 'Not answered'}
                                </span>
                              </p>

                              {!isCorrect && (
                                <p>
                                  <span className="text-gray-600 dark:text-gray-400">Correct answer: </span>
                                  <span className="text-green-700 dark:text-green-300 font-medium">
                                    {question.answer}
                                  </span>
                                </p>
                              )}

                              {question.explanation && (
                                <div className="mt-2 p-2 bg-blue-50 dark:bg-blue-950/50 rounded border border-blue-200 dark:border-blue-800">
                                  <p className="text-blue-800 dark:text-blue-200 text-xs">
                                    {question.explanation}
                                  </p>
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="flex-shrink-0">
                            {isCorrect ? (
                              <CheckCircle className="h-6 w-6 text-green-500" />
                            ) : (
                              <XCircle className="h-6 w-6 text-red-500" />
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </CardContent>
      </Card>
    </motion.div>
  );
};