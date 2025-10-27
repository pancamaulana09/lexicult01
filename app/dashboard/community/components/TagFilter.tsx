'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';

interface TagFilterProps {
  selectedTag: string | null;
  onTagSelect: (tag: string | null) => void;
}

const defaultTags = [
  'language-learning',
  'grammar',
  'vocabulary',
  'practice',
  'tips',
  'discussion',
  'resources',
  'motivation',
  'achievements',
  'challenges',
];

export default function TagFilter({ selectedTag, onTagSelect }: TagFilterProps) {
  const [tags] = useState<string[]>(defaultTags);

  return (
    <ScrollArea className="w-full">
      <div className="flex space-x-2 md:space-x-3 lg:space-x-4 py-2 px-1 md:px-2 lg:px-4">
        <TagButton
          label="For you"
          isSelected={selectedTag === null}
          onClick={() => onTagSelect(null)}
        />

        {tags.map((tag) => (
          <TagButton
            key={tag}
            label={`#${tag}`}
            isSelected={selectedTag === tag}
            onClick={() => onTagSelect(tag)}
          />
        ))}
      </div>
      <ScrollBar orientation="horizontal" className="invisible" />
    </ScrollArea>
  );
}

interface TagButtonProps {
  label: string;
  isSelected: boolean;
  onClick: () => void;
}

// Separate small component for better readability, maintainability
function TagButton({ label, isSelected, onClick }: TagButtonProps) {
  return (
    <Button
      size="sm"
      onClick={onClick}
      className={`
        rounded-full px-3 h-8 text-sm font-medium transition-all duration-150
        border-0
        focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-1
        ${isSelected 
          ? 'bg-blue-500 hover:bg-blue-600 text-white shadow-sm'
          : 'bg-muted hover:bg-muted/70 text-gray-800 dark:text-gray-200'}
      `}
      aria-pressed={isSelected}
    >
      {label}
    </Button>
  );
}
