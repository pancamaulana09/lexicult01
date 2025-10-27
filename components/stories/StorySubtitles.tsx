'use client';

import React from 'react';

interface StorySubtitlesProps {
  showSubtitles: boolean;
  activeSentenceIndex: number;
  sentences: string[];
  subtitlePosition: 'bottom' | 'top';
  voiceSettings: any;
}

const StorySubtitles: React.FC<StorySubtitlesProps> = ({
  showSubtitles,
  activeSentenceIndex,
  sentences,
  subtitlePosition,
  voiceSettings,
}) => {
  if (!showSubtitles || activeSentenceIndex === -1 || !sentences[activeSentenceIndex]) {
    return null;
  }

  return (
    <div className={`fixed ${subtitlePosition === 'bottom' ? 'bottom-4' : 'top-4'} left-1/2 transform -translate-x-1/2 z-50 pointer-events-none`}>
      <div
        className="bg-blue-600/95 text-white px-6 py-3 rounded-xl shadow-2xl backdrop-blur-sm max-w-lg text-center border border-blue-500/30"
        style={{
          backgroundColor: voiceSettings.subtitleColor + Math.round(voiceSettings.subtitleOpacity * 255).toString(16).padStart(2, '0'),
          fontSize: `${voiceSettings.subtitleSize}px`,
          fontFamily: voiceSettings.subtitleFont,
          color: voiceSettings.highContrast ? '#000000' : '#ffffff',
          borderColor: 'var(--border)',
          boxShadow: 'var(--shadow-2xl)'
        }}
        role="region"
        aria-label="Audio subtitles"
        aria-live="polite"
      >
        <p className="font-medium leading-relaxed drop-shadow-sm">
          {sentences[activeSentenceIndex]}
        </p>
      </div>
    </div>
  );
};

export default StorySubtitles;