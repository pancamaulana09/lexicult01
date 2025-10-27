'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { VocabWord } from '@/types/vocab';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent } from '@/components/ui/card';
import { Volume2, Eye, EyeOff, RotateCcw } from 'lucide-react';
import { QuizResults } from '@/components/grammar/QuizResults';

interface VocabReviewProps {
  vocab: VocabWord[];
  deckId: string; // Add deckId prop
  onComplete: () => void;
  onAnswer?: (correct: boolean) => void;
}

export function VocabReview({ vocab, deckId, onComplete, onAnswer }: VocabReviewProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [showAnswer, setShowAnswer] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [streak, setStreak] = useState(0);
  const [reviewMode, setReviewMode] = useState<'typing' | 'flashcard'>('flashcard');
  const [showTranslation, setShowTranslation] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [results, setResults] = useState({
    score: 0,
    total: 0,
    xpEarned: 0
  });
  const [answers, setAnswers] = useState<Array<{
    vocabId: string;
    userAnswer: string;
    correct: boolean;
  }>>([]);

  const currentVocab = vocab[currentIndex];

  // Handle audio playback
  const handlePlayAudio = useCallback(() => {
    if (!currentVocab?.audioUrl) return;
    
    setIsPlaying(true);
    const audio = new Audio(currentVocab.audioUrl);
    audio.play().catch(() => {
      // Handle playback failure silently
    });
    
    audio.addEventListener('ended', () => {
      setIsPlaying(false);
    });
  }, [currentVocab?.audioUrl]);

  // Reset state when vocab changes
  useEffect(() => {
    setCurrentIndex(0);
    setUserAnswer('');
    setShowAnswer(false);
    setStreak(0);
    setShowResults(false);
    setAnswers([]);
  }, [vocab]);

  const handleSubmit = () => {
    if (!currentVocab) return;
    
    const correct = userAnswer.toLowerCase().trim() === currentVocab.translation.toLowerCase().trim();
    
    // Update streak
    if (correct) {
      setStreak(prev => prev + 1);
    } else {
      setStreak(0);
    }
    
    // Store answer
    setAnswers(prev => [
      ...prev,
      {
        vocabId: currentVocab.id,
        userAnswer,
        correct
      }
    ]);
    
    // Notify parent component
    onAnswer?.(correct);
    
    setShowAnswer(true);
  };

  const handleFinishReview = async () => {
    try {
      // Submit all answers to API
      const response = await fetch(`/api/decks/${deckId}/complete`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          answers
        })
      });
      
      const result = await response.json();
      
      if (result.success) {
        setResults({
          score: result.score,
          total: result.total,
          xpEarned: result.xpEarned
        });
        setShowResults(true);
      } else {
        throw new Error(result.error || 'Failed to submit review');
      }
    } catch (error) {
      console.error('Failed to submit review:', error);
      // Show error state or retry
    }
  };

  const handleNext = () => {
    if (currentIndex < vocab.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setUserAnswer('');
      setShowAnswer(false);
      setShowTranslation(false);
    } else {
      handleFinishReview();
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !showAnswer && reviewMode === 'typing') {
      handleSubmit();
    } else if (e.key === ' ' && !showAnswer && reviewMode === 'flashcard') {
      setShowAnswer(true);
    }
  };

  if (!currentVocab) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-[--primary] mb-4"></div>
          <p className="text-[--muted-foreground]">Loading review session...</p>
        </div>
      </div>
    );
  }

  const progress = ((currentIndex + 1) / vocab.length) * 100;
  const isCorrect = userAnswer.toLowerCase().trim() === currentVocab.translation.toLowerCase().trim();

  // Show results screen if review is complete
  if (showResults) {
    return (
      <QuizResults 
        result={results} 
        quiz={{ title: "Vocabulary Review" }} 
        onContinue={onComplete}
      />
    );
  }

  return (
    <div className="vocab-review max-w-2xl mx-auto w-full">
      {/* Progress and Streak */}
      <div className="mb-6 space-y-4">
        <div className="flex justify-between items-center">
          <span className="text-sm font-medium text-[--muted-foreground]">
            Card {currentIndex + 1} of {vocab.length}
          </span>
          {streak > 0 && (
            <div className="flex items-center gap-1 bg-amber-50 text-amber-800 px-2 py-1 rounded-full text-sm">
              <span className="font-bold">🔥</span>
              <span>{streak} streak</span>
            </div>
          )}
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      {/* Review Mode Toggle */}
      <div className="flex justify-center mb-6">
        <div className="inline-flex rounded-lg border border-[--border] bg-[--background] p-1">
          <button
            onClick={() => setReviewMode('flashcard')}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
              reviewMode === 'flashcard'
                ? 'bg-[--primary] text-[--primary-foreground]'
                : 'text-[--foreground] hover:bg-[--accent]'
            }`}
          >
            Flashcard
          </button>
          <button
            onClick={() => setReviewMode('typing')}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
              reviewMode === 'typing'
                ? 'bg-[--primary] text-[--primary-foreground]'
                : 'text-[--foreground] hover:bg-[--accent]'
            }`}
          >
            Typing
          </button>
        </div>
      </div>

      {/* Review Card */}
      <motion.div
        key={currentIndex}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.2 }}
        className="mb-6"
      >
        <Card className="border-[--border] bg-[--card] shadow-lg">
          <CardContent className="p-8">
            <div className="text-center">
              {/* Word and Audio */}
              <div className="flex justify-between items-start mb-8">
                <div className="flex-1">
                  <h2 className="text-4xl font-bold text-[--foreground] mb-2">
                    {currentVocab.term}
                  </h2>
                  {currentVocab.phonetic && (
                    <p className="text-lg text-[--muted-foreground]">
                      /{currentVocab.phonetic}/
                    </p>
                  )}
                </div>
                
                {currentVocab.audioUrl && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handlePlayAudio}
                    disabled={isPlaying}
                    className="text-[--foreground] hover:bg-[--accent]"
                  >
                    <Volume2 className={`h-6 w-6 ${isPlaying ? 'animate-pulse' : ''}`} />
                  </Button>
                )}
              </div>

              {/* Image */}
              {currentVocab.imageUrl && (
                <div className="mb-8 flex justify-center">
                  <div className="bg-[--accent] rounded-xl overflow-hidden border border-[--border] max-w-xs">
                    <img 
                      src={currentVocab.imageUrl} 
                      alt={currentVocab.term} 
                      className="max-h-48 object-contain w-full"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                      }}
                    />
                  </div>
                </div>
              )}

              {/* Tags */}
              <div className="flex flex-wrap justify-center gap-2 mb-8">
                <span className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full">
                  {currentVocab.level}
                </span>
                <span className="px-3 py-1 bg-purple-100 text-purple-800 text-sm rounded-full">
                  {currentVocab.difficulty}
                </span>
                {currentVocab.tags.slice(0, 2).map(tag => (
                  <span 
                    key={tag} 
                    className="px-3 py-1 bg-[--accent] text-[--accent-foreground] text-sm rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {/* Review Content */}
              <AnimatePresence mode="wait">
                {!showAnswer ? (
                  <motion.div
                    key="question"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-6"
                  >
                    {reviewMode === 'typing' ? (
                      <>
                        <div className="space-y-4">
                          <input
                            type="text"
                            value={userAnswer}
                            onChange={(e) => setUserAnswer(e.target.value)}
                            onKeyDown={handleKeyPress}
                            placeholder="Type the translation..."
                            autoFocus
                            className="w-full px-4 py-3 text-lg text-center border-2 border-[--border] rounded-xl focus:border-[--primary] focus:outline-none bg-[--background] text-[--foreground]"
                          />
                          <p className="text-sm text-[--muted-foreground]">
                            Press Enter to submit
                          </p>
                        </div>
                        
                        <Button
                          onClick={handleSubmit}
                          disabled={!userAnswer.trim()}
                          className="w-full py-3 text-lg bg-[--primary] hover:bg-[--primary-foreground] text-[--primary-foreground] hover:text-[--foreground]"
                        >
                          Show Answer
                        </Button>
                      </>
                    ) : (
                      <div className="space-y-6">
                        <div className="flex justify-center">
                          <Button
                            onClick={() => setShowTranslation(!showTranslation)}
                            variant="outline"
                            className="flex items-center gap-2 border-[--border] bg-[--background] text-[--foreground] hover:bg-[--accent]"
                          >
                            {showTranslation ? (
                              <>
                                <EyeOff className="h-4 w-4" />
                                Hide Translation
                              </>
                            ) : (
                              <>
                                <Eye className="h-4 w-4" />
                                Show Translation
                              </>
                            )}
                          </Button>
                        </div>
                        
                        {showTranslation && (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="p-4 bg-[--accent] rounded-xl border border-[--border]"
                          >
                            <p className="text-2xl font-bold text-[--foreground]">
                              {currentVocab.translation}
                            </p>
                          </motion.div>
                        )}
                        
                        <Button
                          onClick={() => setShowAnswer(true)}
                          className="w-full py-3 text-lg bg-[--primary] hover:bg-[--primary-foreground] text-[--primary-foreground] hover:text-[--foreground]"
                        >
                          I Know This
                        </Button>
                        
                        <p className="text-sm text-[--muted-foreground]">
                          Press Space to reveal answer
                        </p>
                      </div>
                    )}
                  </motion.div>
                ) : (
                  <motion.div
                    key="answer"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-6"
                  >
                    <div className={`p-6 rounded-xl ${
                      reviewMode === 'typing' 
                        ? (isCorrect ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200')
                        : 'bg-[--accent] border border-[--border]'
                    }`}>
                      <div className="flex flex-col items-center">
                        {reviewMode === 'typing' && (
                          <>
                            {isCorrect ? (
                              <div className="flex items-center gap-2 mb-3">
                                <span className="text-green-600 font-bold">Correct!</span>
                              </div>
                            ) : (
                              <div className="flex items-center gap-2 mb-3">
                                <span className="text-red-600 font-bold">Incorrect</span>
                              </div>
                            )}
                            
                            <div className="text-left w-full max-w-md space-y-3 mb-4">
                              <div>
                                <p className="text-sm text-[--muted-foreground]">Your answer:</p>
                                <p className={`font-medium ${isCorrect ? 'text-green-700' : 'text-red-700'}`}>
                                  {userAnswer || '(empty)'}
                                </p>
                              </div>
                              
                              {!isCorrect && (
                                <div>
                                  <p className="text-sm text-[--muted-foreground]">Correct answer:</p>
                                  <p className="font-medium text-green-700">
                                    {currentVocab.translation}
                                  </p>
                                </div>
                              )}
                            </div>
                          </>
                        )}
                        
                        {reviewMode === 'flashcard' && (
                          <div className="text-left w-full max-w-md space-y-3 mb-4">
                            <div>
                              <p className="text-sm text-[--muted-foreground]">Translation:</p>
                              <p className="text-2xl font-bold text-[--foreground]">
                                {currentVocab.translation}
                              </p>
                            </div>
                          </div>
                        )}
                        
                        {currentVocab.example && (
                          <div className="pt-3 mt-3 border-t border-gray-200 w-full">
                            <p className="text-sm text-[--muted-foreground]">Example:</p>
                            <p className="italic text-gray-700">"{currentVocab.example}"</p>
                            {currentVocab.exampleTranslation && (
                              <p className="text-sm text-gray-600">{currentVocab.exampleTranslation}</p>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <Button
                      onClick={handleNext}
                      className="w-full py-3 text-lg bg-[--primary] hover:bg-[--primary-foreground] text-[--primary-foreground] hover:text-[--foreground]"
                    >
                      {currentIndex < vocab.length - 1 ? 'Next Card' : 'Finish Review'}
                    </Button>
                    
                    <Button
                      variant="ghost"
                      onClick={() => setShowAnswer(false)}
                      className="w-full text-[--muted-foreground] hover:text-[--foreground]"
                    >
                      <RotateCcw className="h-4 w-4 mr-2" />
                      See question again
                    </Button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Navigation Hints */}
      <div className="text-center text-sm text-[--muted-foreground]">
        {reviewMode === 'typing' ? (
          <p>{showAnswer ? 'Continue to next card' : 'Press Enter to submit'}</p>
        ) : (
          <p>{showAnswer ? 'Continue to next card' : 'Press Space to reveal answer'}</p>
        )}
      </div>
    </div>
  );
}