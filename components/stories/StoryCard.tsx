'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Story } from '@/types/story';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { BookOpen, Clock, Trophy, Volume2, Bookmark, BookmarkCheck } from 'lucide-react';

interface StoryCardProps {
  story: Story;
  onBookmark?: (storyId: string) => void;
}

export function StoryCard({ story, onBookmark }: StoryCardProps) {
  const [bookmarked, setBookmarked] = useState(story.isBookmarked || false);

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'A1': return 'bg-[--chart-2] text-[--primary-foreground]';
      case 'A2': return 'bg-[--chart-2] text-[--primary-foreground]';
      case 'B1': return 'bg-[--chart-1] text-[--primary-foreground]';
      case 'B2': return 'bg-[--chart-1] text-[--primary-foreground]';
      case 'C1': return 'bg-[--chart-3] text-[--primary-foreground]';
      case 'C2': return 'bg-[--chart-3] text-[--primary-foreground]';
      default: return 'bg-[--muted] text-[--muted-foreground]';
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'EASY': return 'text-[--chart-2]';
      case 'MEDIUM': return 'text-[--chart-3]';
      case 'HARD': return 'text-[--destructive]';
      default: return 'text-[--muted-foreground]';
    }
  };

  return (
    <motion.div
      className="bg-[--card] flex flex-col rounded-xl border border-[--border] shadow-sm hover:shadow-md transition-shadow h-full"
      whileHover={{ y: -4 }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      {/* Cover image */}
      {story?.imageUrl && (
        <div className="relative h-40 w-full">
          <Image
            src={story.imageUrl}
            alt={story?.title || 'Story'}
            fill
            className="object-cover rounded-t-xl"
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.style.display = 'none';
            }}
          />
          <Button
            variant="secondary"
            size="icon"
            className="absolute top-2 right-2 rounded-full bg-white/80 hover:bg-white"
            onClick={() => {
              const newBookmarked = !bookmarked;
              setBookmarked(newBookmarked);
              onBookmark?.(story?.id || '');
            }}
          >
            {bookmarked ? (
              <BookmarkCheck className="h-4 w-4 text-[--primary]" />
            ) : (
              <Bookmark className="h-4 w-4 text-[--muted-foreground]" />
            )}
          </Button>
        </div>
      )}

      {/* Content */}
      <div className="flex flex-col flex-1 p-4">
        {/* Badges */}
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <Badge className={getLevelColor(story?.level || 'A1')}>{story?.level || 'A1'}</Badge>
          <Badge className={getDifficultyColor(story?.difficulty || 'MEDIUM')}>{story?.difficulty || 'MEDIUM'}</Badge>
          {story?.userProgress?.completed && (
            <Badge className="bg-[--chart-2] text-[--primary-foreground] flex items-center gap-1">
              <Trophy className="h-3 w-3" />
              Done
            </Badge>
          )}
        </div>

        {/* Title + description */}
        <h3 className="text-lg font-semibold text-[--foreground] mb-1 line-clamp-2">
          {story?.title || 'Untitled Story'}
        </h3>
        {story?.description && (
          <p className="text-[--muted-foreground] text-sm mb-3 line-clamp-2">
            {story.description}
          </p>
        )}

        {/* Meta info */}
        <div className="flex items-center gap-4 text-xs text-[--muted-foreground] mb-4">
          <span className="flex items-center gap-1">
            <BookOpen className="h-3 w-3" />
            {story?.vocabLinks?.length || 0} words
          </span>
          <span className="flex items-center gap-1">
            <Volume2 className="h-3 w-3" />
            {story?.grammarLinks?.length || 0} grammar
          </span>
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            ~5 min
          </span>
        </div>

        {/* Actions */}
        <div className="mt-auto flex gap-2">
          <Button asChild className="flex-1">
            <Link href={`/dashboard/stories/${story?.slug || ''}`}>Read</Link>
          </Button>
          {(story?.quizzes?.length || 0) > 0 && (
            <Button asChild variant="outline" className="flex-1">
              <Link href={`/dashboard/stories/${story?.slug || ''}/quiz`}>Quiz</Link>
            </Button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
