'use client';

import React, { memo } from 'react';
import { motion } from 'framer-motion';

interface BilingualStoryContentProps {
  originalText: string;
  translationText: string;
  activeSentenceIndex?: number;
  onSentenceClick?: (index: number) => void;
  fontSize?: 'sm' | 'base' | 'lg' | 'xl';
  prefersReducedMotion?: boolean;
}

const BilingualStoryContent: React.FC<BilingualStoryContentProps> = memo(({
  originalText,
  translationText,
  activeSentenceIndex = -1,
  onSentenceClick,
  fontSize = 'base',
  prefersReducedMotion = false
}) => {
  // Split text into sentences using regex for ., ?, !
  const splitIntoSentences = (text: string): string[] => {
    if (!text) return [];
    // Match sentences ending with ., ?, or !
    const sentenceRegex = /[^.!?]+[.!?]+/g;
    const sentences = text.match(sentenceRegex) || [text];
    return sentences.map(s => s.trim()).filter(s => s.length > 0);
  };

  const originalSentences = splitIntoSentences(originalText);
  const translationSentences = splitIntoSentences(translationText);

  // Ensure we have matching pairs (use the minimum length)
  const maxLength = Math.min(originalSentences.length, translationSentences.length);

  const fontSizeClasses = {
    sm: 'text-sm',
    base: 'text-base',
    lg: 'text-lg',
    xl: 'text-xl',
  };

  return (
    <div className="space-y-4">
      {Array.from({ length: maxLength }, (_, index) => (
        <motion.div
          key={index}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: index * 0.05 }}
          className={`cursor-pointer transition-all duration-200 rounded-lg p-3 ${
            activeSentenceIndex === index
              ? 'bg-blue-500/20 border border-blue-500/30 shadow-lg'
              : 'hover:bg-slate-800/50 hover:border hover:border-slate-700/50'
          }`}
          onClick={() => onSentenceClick?.(index)}
          role="button"
          tabIndex={0}
          aria-label={`Sentence pair ${index + 1}`}
        >
          {/* Translation (Indonesian) - above */}
          <div className="text-sm text-slate-400 italic mb-1 leading-relaxed">
            {translationSentences[index]}
          </div>

          {/* Original (German) - below */}
          <div className={`${fontSizeClasses[fontSize]} text-slate-200 font-medium mb-3 leading-relaxed`}>
            {originalSentences[index]}
          </div>
        </motion.div>
      ))}

      {/* Handle case where texts have different sentence counts */}
      {originalSentences.length !== translationSentences.length && (
        <div className="text-xs text-slate-500 italic mt-4 p-2 bg-slate-800/30 rounded">
          Note: Original and translation have different sentence counts.
          Showing {maxLength} paired sentences.
        </div>
      )}
    </div>
  );
});

BilingualStoryContent.displayName = 'BilingualStoryContent';

export default BilingualStoryContent;