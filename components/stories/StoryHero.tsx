'use client';

import React from 'react';
import { Share2, Bookmark, BookmarkCheck, Heart, Maximize, Minimize } from 'lucide-react';

interface StoryHeroProps {
  title: string;
  description: string;
  level: string;
  difficulty: string;
  imageUrl: string;
  isBookmarked: boolean;
  isFullscreen: boolean;
  onBookmarkToggle: () => void;
  onFullscreenToggle: () => void;
}

const StoryHero: React.FC<StoryHeroProps> = ({
  title,
  description,
  level,
  difficulty,
  imageUrl,
  isBookmarked,
  isFullscreen,
  onBookmarkToggle,
  onFullscreenToggle,
}) => {
  return (
    <div className="relative h-64 sm:h-80 bg-gray-900 overflow-hidden" style={{ backgroundColor: 'var(--background)' }}>
      <img src={imageUrl} alt={title} className="w-full h-full object-cover opacity-60" />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />

      <div className="absolute inset-0 flex flex-col justify-end p-4 sm:p-6 text-white">
        <div className="flex items-center gap-2 mb-3">
          <span className="px-2 sm:px-3 py-1 rounded-full text-xs font-bold bg-green-500/30 text-green-200 border border-green-400" style={{ backgroundColor: 'var(--accent)', color: 'var(--primary)', borderColor: 'var(--primary)' }}>
            {level}
          </span>
          <span className="px-2 sm:px-3 py-1 rounded-full text-xs font-bold bg-blue-500/30 text-blue-200 border border-blue-400" style={{ backgroundColor: 'var(--accent)', color: 'var(--primary)', borderColor: 'var(--primary)' }}>
            {difficulty}
          </span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-black mb-2" style={{ color: 'var(--foreground)' }}>{title}</h1>
        <p className="text-gray-300 max-w-2xl text-sm sm:text-base" style={{ color: 'var(--muted-foreground)' }}>{description}</p>
      </div>

      <div className="absolute top-6 right-6 flex gap-2">
        <button className="p-3 bg-white/10 hover:bg-white/20 rounded-full backdrop-blur transition text-white" style={{ backgroundColor: 'var(--muted)', color: 'var(--foreground)' }} aria-label="Share story">
          <Share2 size={20} />
        </button>
        <button
          data-bookmark-button
          onClick={onBookmarkToggle}
          disabled={false} // We'll handle loading in parent
          className="p-3 bg-white/10 hover:bg-white/20 rounded-full backdrop-blur transition text-white transform hover:scale-110 disabled:opacity-50 disabled:cursor-not-allowed"
          style={{ backgroundColor: 'var(--muted)', color: isBookmarked ? 'var(--primary)' : 'var(--foreground)' }}
          aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark story'}
        >
          {isBookmarked ? <BookmarkCheck size={20} className="text-yellow-400" /> : <Bookmark size={20} />}
        </button>
        <button className="p-3 bg-white/10 hover:bg-white/20 rounded-full backdrop-blur transition text-white" style={{ backgroundColor: 'var(--muted)', color: 'var(--foreground)' }} aria-label="Like story">
          <Heart size={20} />
        </button>
        <button
          onClick={onFullscreenToggle}
          className="p-3 bg-white/10 hover:bg-white/20 rounded-full backdrop-blur transition text-white"
          style={{ backgroundColor: 'var(--muted)', color: 'var(--foreground)' }}
          aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
        >
          {isFullscreen ? <Minimize size={20} /> : <Maximize size={20} />}
        </button>
      </div>
    </div>
  );
};

export default StoryHero;