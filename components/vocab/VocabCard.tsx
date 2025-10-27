'use client';

import { useState, useEffect } from 'react';
import { VocabWord } from '@/types/vocab';
import { Progress } from '@/components/ui/progress';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, RotateCcw, BookOpen, Play, Pause } from 'lucide-react';

interface VocabCardProps {
  vocab: VocabWord;
}

export function VocabCard({ vocab }: VocabCardProps) {
  const [flipped, setFlipped] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioElement, setAudioElement] = useState<HTMLAudioElement | null>(null);
  
  const progress = vocab.userProgress 
    ? Math.round((vocab.userProgress.correctCount / Math.max(1, vocab.userProgress.attempts)) * 100)
    : 0;

  // Clean up audio on unmount
  useEffect(() => {
    return () => {
      if (audioElement) {
        audioElement.pause();
        audioElement.remove();
      }
    };
  }, [audioElement]);

  const handlePlayAudio = () => {
    if (!vocab.audioUrl) return;
    
    // If audio is already playing, pause it
    if (audioElement) {
      if (isPlaying) {
        audioElement.pause();
        setIsPlaying(false);
        return;
      } else {
        audioElement.play();
        setIsPlaying(true);
        return;
      }
    }
    
    // Create new audio element
    const audio = new Audio(vocab.audioUrl);
    setAudioElement(audio);
    setIsPlaying(true);
    
    audio.play().catch(error => {
      console.error('Audio playback failed:', error);
      setIsPlaying(false);
    });
    
    audio.addEventListener('ended', () => {
      setIsPlaying(false);
    });
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'EASY': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'MEDIUM': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'HARD': return 'bg-rose-100 text-rose-800 border-rose-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'A1': return 'bg-sky-100 text-sky-800 border-sky-200';
      case 'A2': return 'bg-cyan-100 text-cyan-800 border-cyan-200';
      case 'B1': return 'bg-teal-100 text-teal-800 border-teal-200';
      case 'B2': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'C1': return 'bg-green-100 text-green-800 border-green-200';
      case 'C2': return 'bg-lime-100 text-lime-800 border-lime-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <motion.div 
      className="relative h-80 cursor-pointer rounded-2xl overflow-hidden shadow-lg border border-gray-200 bg-white"
      whileHover={{ y: -5, boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)" }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring", stiffness: 400, damping: 17 }}
    >
      {/* Front of Card */}
      <AnimatePresence mode="wait">
        {!flipped ? (
          <motion.div
            key="front"
            initial={{ opacity: 0, rotateY: -90 }}
            animate={{ opacity: 1, rotateY: 0 }}
            exit={{ opacity: 0, rotateY: 90 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="absolute inset-0 p-6 flex flex-col"
            onClick={() => setFlipped(true)}
          >
            {/* Header with tags */}
            <div className="flex flex-wrap gap-2 mb-4">
              <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getDifficultyColor(vocab.difficulty)}`}>
                {vocab.difficulty}
              </span>
              <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getLevelColor(vocab.level)}`}>
                {vocab.level}
              </span>
            </div>
            
            {/* Main content */}
            <div className="flex-1 flex flex-col items-center justify-center text-center">
              <h2 className="text-3xl font-bold text-gray-900 mb-2">{vocab.term}</h2>
              {vocab.phonetic && (
                <p className="text-lg text-gray-500 mb-4">/{vocab.phonetic}/</p>
              )}
              
              {vocab.imageUrl && (
                <div className="mb-6 rounded-xl overflow-hidden bg-gray-100 border border-gray-200">
                  <img 
                    src={vocab.imageUrl} 
                    alt={vocab.term} 
                    className="max-h-32 object-contain mx-auto"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                    }}
                  />
                </div>
              )}
              
              {/* Tags */}
              <div className="flex flex-wrap justify-center gap-2 mt-2">
                {vocab.tags.slice(0, 3).map(tag => (
                  <span 
                    key={tag} 
                    className="px-2.5 py-0.5 bg-sky-50 text-sky-700 text-xs font-medium rounded-full"
                  >
                    {tag}
                  </span>
                ))}
                {vocab.tags.length > 3 && (
                  <span className="px-2.5 py-0.5 bg-gray-100 text-gray-600 text-xs font-medium rounded-full">
                    +{vocab.tags.length - 3}
                  </span>
                )}
              </div>
            </div>
            
            {/* Footer with audio and flip indicator */}
            <div className="flex justify-between items-center pt-4 border-t border-gray-100">
              <div>
                {vocab.audioUrl && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePlayAudio();
                    }}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                      isPlaying 
                        ? 'bg-rose-100 text-rose-700 hover:bg-rose-200' 
                        : 'bg-sky-100 text-sky-700 hover:bg-sky-200'
                    }`}
                    aria-label={isPlaying ? "Pause pronunciation" : "Play pronunciation"}
                  >
                    {isPlaying ? (
                      <>
                        <Pause className="h-4 w-4" />
                        <span>Playing</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="h-4 w-4" />
                        <span>Pronounce</span>
                      </>
                    )}
                  </button>
                )}
              </div>
              
              <div className="flex items-center gap-1 text-gray-500 text-sm">
                <BookOpen className="h-4 w-4" />
                <span>Click to flip</span>
              </div>
            </div>
          </motion.div>
        ) : (
          /* Back of Card */
          <motion.div
            key="back"
            initial={{ opacity: 0, rotateY: 90 }}
            animate={{ opacity: 1, rotateY: 0 }}
            exit={{ opacity: 0, rotateY: -90 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="absolute inset-0 p-6 flex flex-col bg-gradient-to-br from-sky-50 to-cyan-50"
            onClick={() => setFlipped(false)}
          >
            {/* Header with translation and flip back button */}
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-3xl font-bold text-sky-700">{vocab.translation}</h2>
                {vocab.partOfSpeech && (
                  <p className="text-lg text-sky-600 capitalize mt-1">{vocab.partOfSpeech}</p>
                )}
              </div>
              
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setFlipped(false);
                }}
                className="p-2 rounded-full bg-white shadow-sm hover:bg-gray-50 text-gray-600 transition-colors"
                aria-label="Flip back to word"
              >
                <RotateCcw className="h-5 w-5" />
              </button>
            </div>
            
            {/* Definition */}
            {vocab.definition && (
              <div className="mb-4">
                <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-1">Definition</h3>
                <p className="text-gray-800">{vocab.definition}</p>
              </div>
            )}
            
            {/* Example */}
            {vocab.example && (
              <div className="mb-4 p-4 bg-white rounded-xl border border-gray-200 shadow-sm">
                <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-2">Example</h3>
                <p className="text-gray-800 italic mb-1">"{vocab.example}"</p>
                <p className="text-gray-600 text-sm">{vocab.exampleTranslation}</p>
              </div>
            )}
            
            {/* Tags */}
            <div className="flex flex-wrap gap-2 mb-4">
              {vocab.tags.map(tag => (
                <span 
                  key={tag} 
                  className="px-2.5 py-1 bg-white text-sky-700 text-xs font-medium rounded-full border border-sky-200"
                >
                  {tag}
                </span>
              ))}
            </div>
            
            {/* Progress */}
            {vocab.userProgress && (
              <div className="mt-auto pt-4 border-t border-sky-100">
                <div className="flex justify-between text-sm text-sky-800 mb-1">
                  <span className="font-medium">Learning Progress</span>
                  <span className="font-bold">{progress}%</span>
                </div>
                <Progress value={progress} className="h-2.5 bg-sky-100" />
                <div className="flex justify-between text-xs text-sky-700 mt-1">
                  <span>{vocab.userProgress.correctCount} correct</span>
                  <span>{vocab.userProgress.incorrectCount} incorrect</span>
                </div>
              </div>
            )}
            
            {/* Footer */}
            <div className="flex justify-center pt-3 text-gray-500 text-sm">
              <div className="flex items-center gap-1">
                <RotateCcw className="h-4 w-4" />
                <span>Click to see word</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}