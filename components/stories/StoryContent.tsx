'use client';

import React from 'react';

interface StoryContentProps {
  title: string;
  content: string;
  translation?: string;
  sentences: string[];
  activeSentenceIndex: number;
  showTranslation: boolean;
  fontSize: 'sm' | 'base' | 'lg' | 'xl';
  fontSizeClasses: Record<string, string>;
  voiceSettings: any;
  prefersReducedMotion: boolean;
  onSentenceClick: (index: number) => void;
}

const StoryContent: React.FC<StoryContentProps> = ({
  title,
  content,
  translation,
  sentences,
  activeSentenceIndex,
  showTranslation,
  fontSize,
  fontSizeClasses,
  voiceSettings,
  prefersReducedMotion,
  onSentenceClick,
}) => {
  return (
    <div
      className={`max-w-none overflow-y-auto max-h-80 sm:max-h-96 md:max-h-[32rem] ${fontSizeClasses[fontSize]} text-gray-800 leading-relaxed relative ${
        voiceSettings.dyslexiaFriendly ? 'font-dyslexic' : ''
      } ${voiceSettings.largerText ? 'text-xl' : ''} ${voiceSettings.highContrast ? 'high-contrast' : ''}`}
      style={{
        fontSize: voiceSettings.largerText ? '1.25rem' : undefined,
        lineHeight: voiceSettings.readingMode === 'comfort' ? '1.8' : voiceSettings.readingMode === 'focus' ? '1.6' : '1.4',
        color: 'var(--foreground)',
        backgroundColor: voiceSettings.nightMode ? 'var(--background)' : 'transparent'
      }}
      role="main"
      aria-label="Story content"
      tabIndex={0}
    >
      <h2 className="text-2xl font-bold mb-4" style={{ color: 'var(--foreground)' }}>{title}</h2>
      <div className="prose prose-gray max-w-none relative">
        {sentences.length > 0 ? (
          sentences.map((sentence, index) => (
            <span
              key={index}
              className={`cursor-pointer ${voiceSettings.reducedMotion || prefersReducedMotion ? '' : 'transition-all duration-200'} ${
                activeSentenceIndex === index
                  ? 'bg-blue-600/90 text-white font-medium px-2 py-1 rounded-md shadow-lg backdrop-blur-sm'
                  : 'hover:bg-blue-50/50'
              }`}
              style={{
                backgroundColor: activeSentenceIndex === index ? voiceSettings.highlightColor : 'transparent',
                color: activeSentenceIndex === index ? '#ffffff' : 'var(--foreground)',
                borderRadius: '0.375rem'
              }}
              onClick={() => onSentenceClick(index)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSentenceClick(index);
                }
              }}
              aria-label={`Click to jump to sentence ${index + 1}`}
              aria-current={activeSentenceIndex === index ? 'true' : 'false'}
            >
              {sentence}{' '}
            </span>
          ))
        ) : (
          content ? (
            <div dangerouslySetInnerHTML={{ __html: content.replace(/\n/g, '<br />') }} />
          ) : (
            <p className="text-gray-500 italic">Content not available</p>
          )
        )}
      </div>

      {showTranslation && translation && (
        <div className="mt-8 pt-8 border-t-2 border-blue-200" style={{ borderColor: 'var(--border)' }}>
          <h3 className="text-blue-600 font-bold mb-4" style={{ color: 'var(--primary)' }}>Translation:</h3>
          <div className="prose prose-gray max-w-none text-gray-600" style={{ color: 'var(--muted-foreground)' }}>
            <div dangerouslySetInnerHTML={{ __html: translation.replace(/\n/g, '<br />') }} />
          </div>
        </div>
      )}
    </div>
  );
};

export default StoryContent;