'use client';

import React from 'react';
import { Eye } from 'lucide-react';

interface StoryStatsProps {
  readingTime: number;
  vocabCount: number;
  grammarCount: number;
  quizCount: number;
  views: number;
}

const StoryStats: React.FC<StoryStatsProps> = ({
  readingTime,
  vocabCount,
  grammarCount,
  quizCount,
  views,
}) => {
  return (
    <div className="bg-white border-b border-gray-200 sticky top-0 z-40" style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="text-center">
            <p className="text-sm text-gray-600" style={{ color: 'var(--muted-foreground)' }}>Reading Time</p>
            <p className="text-xl font-bold text-gray-900" style={{ color: 'var(--foreground)' }}>{readingTime}m</p>
          </div>
          <div className="text-center">
            <p className="text-sm text-gray-600" style={{ color: 'var(--muted-foreground)' }}>Vocabulary</p>
            <p className="text-xl font-bold text-blue-600" style={{ color: 'var(--primary)' }}>{vocabCount}</p>
          </div>
          <div className="text-center">
            <p className="text-sm text-gray-600" style={{ color: 'var(--muted-foreground)' }}>Grammar Rules</p>
            <p className="text-xl font-bold text-purple-600" style={{ color: 'var(--primary)' }}>{grammarCount}</p>
          </div>
          <div className="text-center">
            <p className="text-sm text-gray-600" style={{ color: 'var(--muted-foreground)' }}>Quizzes</p>
            <p className="text-xl font-bold text-green-600" style={{ color: 'var(--primary)' }}>{quizCount}</p>
          </div>
          <div className="text-center">
            <p className="text-sm text-gray-600" style={{ color: 'var(--muted-foreground)' }}>Engagement</p>
            <div className="flex items-center justify-center gap-1 mt-1">
              <Eye size={14} className="text-gray-600" style={{ color: 'var(--muted-foreground)' }} />
              <span className="text-sm font-bold text-gray-900" style={{ color: 'var(--foreground)' }}>{views}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StoryStats;