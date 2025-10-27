'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { CheckCircle, XCircle, Trophy, Sparkles } from 'lucide-react';

interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  answer: string;
  difficulty: string;
}

interface QuizSectionProps {
  storySlug: string;
  quizzes: QuizQuestion[];
  onQuizComplete?: (results: QuizResults) => void;
}

interface QuizResults {
  score: number;
  xpEarned: number;
  correctCount: number;
  incorrectCount: number;
  totalQuestions: number;
  completed: boolean;
}

interface AnswerState {
  selected: string | null;
  isCorrect: boolean | null;
  showResult: boolean;
}

const QuizSection: React.FC<QuizSectionProps> = ({
  storySlug,
  quizzes,
  onQuizComplete
}) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [answerStates, setAnswerStates] = useState<Record<string, AnswerState>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [results, setResults] = useState<QuizResults | null>(null);
  const [showXPReward, setShowXPReward] = useState(false);

  const shouldReduceMotion = useReducedMotion();

  const currentQuestion = quizzes[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === quizzes.length - 1;

  const handleAnswerSelect = useCallback((questionId: string, answer: string) => {
    if (answerStates[questionId]?.showResult) return;

    setAnswers(prev => ({ ...prev, [questionId]: answer }));

    const isCorrect = answer === quizzes.find(q => q.id === questionId)?.answer;
    setAnswerStates(prev => ({
      ...prev,
      [questionId]: {
        selected: answer,
        isCorrect,
        showResult: true
      }
    }));

    // Auto-advance after showing result
    setTimeout(() => {
      if (!isLastQuestion) {
        setCurrentQuestionIndex(prev => prev + 1);
      }
    }, 1500);
  }, [answerStates, quizzes, isLastQuestion]);

  const handleSubmitQuiz = useCallback(async () => {
    if (Object.keys(answers).length !== quizzes.length) return;

    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/stories/${storySlug}/quiz`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers })
      });

      if (!response.ok) {
        throw new Error('Failed to submit quiz');
      }

      const data = await response.json();
      setResults(data);
      setShowResults(true);

      if (data.xpEarned > 0) {
        setShowXPReward(true);
        setTimeout(() => setShowXPReward(false), 3000);
      }

      onQuizComplete?.(data);
    } catch (error) {
      console.error('Error submitting quiz:', error);
      // Could show error toast here
    } finally {
      setIsSubmitting(false);
    }
  }, [answers, quizzes.length, storySlug, onQuizComplete]);

  const resetQuiz = useCallback(() => {
    setCurrentQuestionIndex(0);
    setAnswers({});
    setAnswerStates({});
    setShowResults(false);
    setResults(null);
    setShowXPReward(false);
  }, []);

  // Auto-submit when all questions are answered
  useEffect(() => {
    if (Object.keys(answers).length === quizzes.length && !showResults) {
      const timer = setTimeout(() => {
        handleSubmitQuiz();
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [answers, quizzes.length, showResults, handleSubmitQuiz]);

  if (showResults && results) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-xl shadow-sm border border-gray-200 p-8"
        style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
      >
        <div className="text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          >
            <Trophy className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
          </motion.div>

          <h3 className="text-2xl font-bold text-gray-900 mb-2" style={{ color: 'var(--foreground)' }}>
            Quiz Complete!
          </h3>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600" style={{ color: 'var(--primary)' }}>
                {results.score}%
              </p>
              <p className="text-sm text-gray-600" style={{ color: 'var(--muted-foreground)' }}>
                Score
              </p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">
                {results.correctCount}
              </p>
              <p className="text-sm text-gray-600" style={{ color: 'var(--muted-foreground)' }}>
                Correct
              </p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-red-600">
                {results.incorrectCount}
              </p>
              <p className="text-sm text-gray-600" style={{ color: 'var(--muted-foreground)' }}>
                Incorrect
              </p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-purple-600">
                +{results.xpEarned} XP
              </p>
              <p className="text-sm text-gray-600" style={{ color: 'var(--muted-foreground)' }}>
                Earned
              </p>
            </div>
          </div>

          <button
            onClick={resetQuiz}
            className="bg-gradient-to-r from-blue-600 to-blue-700 text-white font-bold py-3 px-8 rounded-lg hover:shadow-lg transition"
            style={{ backgroundColor: 'var(--primary)', color: 'var(--primary-foreground)' }}
          >
            Try Again
          </button>
        </div>
      </motion.div>
    );
  }

  if (!currentQuestion) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center"
           style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}>
        <p className="text-gray-600" style={{ color: 'var(--muted-foreground)' }}>
          No quiz questions available
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8"
         style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}>
      {/* XP Reward Modal */}
      <AnimatePresence>
        {showXPReward && results && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
            onClick={() => setShowXPReward(false)}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="bg-white rounded-xl p-8 text-center max-w-sm mx-4"
              style={{ backgroundColor: 'var(--card)' }}
            >
              <motion.div
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 0.5, repeat: 3 }}
              >
                <Sparkles className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
              </motion.div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2" style={{ color: 'var(--foreground)' }}>
                +{results.xpEarned} XP Earned!
              </h3>
              <p className="text-gray-600" style={{ color: 'var(--muted-foreground)' }}>
                Great job! Keep up the excellent work.
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-semibold text-gray-700" style={{ color: 'var(--foreground)' }}>
            Question {currentQuestionIndex + 1} of {quizzes.length}
          </span>
          <span className={`px-2 py-1 rounded text-xs font-bold ${
            currentQuestion.difficulty === 'EASY' ? 'bg-green-100 text-green-800' :
            currentQuestion.difficulty === 'MEDIUM' ? 'bg-yellow-100 text-yellow-800' :
            'bg-red-100 text-red-800'
          }`}>
            {currentQuestion.difficulty}
          </span>
        </div>
        <div className="w-full bg-gray-300 rounded-full h-2" style={{ backgroundColor: 'var(--muted)' }}>
          <motion.div
            className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full"
            style={{ backgroundColor: 'var(--primary)' }}
            initial={{ width: 0 }}
            animate={{ width: `${((currentQuestionIndex + 1) / quizzes.length) * 100}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
      </div>

      {/* Question */}
      <motion.div
        key={currentQuestion.id}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        className="mb-6"
      >
        <h3 className="text-xl font-bold text-gray-900 mb-4" style={{ color: 'var(--foreground)' }}>
          {currentQuestion.question}
        </h3>

        <div className="space-y-3">
          {currentQuestion.options.map((option, index) => {
            const answerState = answerStates[currentQuestion.id];
            const isSelected = answerState?.selected === option;
            const isCorrectOption = option === currentQuestion.answer;
            const showResult = answerState?.showResult;

            return (
              <motion.button
                key={option}
                onClick={() => handleAnswerSelect(currentQuestion.id, option)}
                disabled={showResult}
                className={`w-full p-4 border-2 rounded-lg text-left transition-all ${
                  showResult && isCorrectOption
                    ? 'border-green-500 bg-green-50 text-green-800'
                    : showResult && isSelected && !isCorrectOption
                    ? 'border-red-500 bg-red-50 text-red-800'
                    : isSelected
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-blue-300 hover:bg-blue-50'
                }`}
                style={{
                  borderColor: showResult && isCorrectOption ? '#10b981' :
                              showResult && isSelected && !isCorrectOption ? '#ef4444' :
                              isSelected ? 'var(--primary)' : 'var(--border)',
                  backgroundColor: showResult && isCorrectOption ? '#f0fdf4' :
                                  showResult && isSelected && !isCorrectOption ? '#fef2f2' :
                                  isSelected ? 'var(--accent)' : 'var(--card)'
                }}
                whileHover={!showResult ? { scale: 1.02 } : {}}
                whileTap={!showResult ? { scale: 0.98 } : {}}
                animate={showResult && isSelected && !isCorrectOption && !shouldReduceMotion ? {
                  x: [-10, 10, -10, 10, 0],
                  transition: { duration: 0.5 }
                } : {}}
              >
                <div className="flex items-center justify-between">
                  <span style={{ color: 'var(--foreground)' }}>{option}</span>
                  <AnimatePresence>
                    {showResult && isSelected && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                      >
                        {isCorrectOption ? (
                          <CheckCircle className="w-6 h-6 text-green-600" />
                        ) : (
                          <XCircle className="w-6 h-6 text-red-600" />
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Glow effect for correct answers */}
                <AnimatePresence>
                  {showResult && isCorrectOption && !shouldReduceMotion && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: [0, 1, 0] }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 1, repeat: 2 }}
                      className="absolute inset-0 border-2 border-green-400 rounded-lg pointer-events-none"
                      style={{
                        boxShadow: '0 0 20px rgba(34, 197, 94, 0.5)',
                        background: 'linear-gradient(45deg, rgba(34, 197, 94, 0.1), transparent)'
                      }}
                    />
                  )}
                </AnimatePresence>
              </motion.button>
            );
          })}
        </div>
      </motion.div>

      {/* Submit Button */}
      {isLastQuestion && Object.keys(answers).length === quizzes.length && (
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          onClick={handleSubmitQuiz}
          disabled={isSubmitting}
          className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white font-bold py-3 rounded-lg hover:shadow-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
          style={{ backgroundColor: 'var(--primary)', color: 'var(--primary-foreground)' }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          {isSubmitting ? 'Submitting...' : 'Submit Quiz'}
        </motion.button>
      )}
    </div>
  );
};

export default QuizSection;