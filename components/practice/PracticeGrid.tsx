// components/practice/PracticeGrid.tsx
'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { GrammarTopicCard } from '@/components/grammar/GrammarTopicCard';
import { StoryCard } from '@/components/stories/StoryCard';
import { PracticeItem } from '@/types/practice';

interface PracticeGridProps {
  grammarTopics: PracticeItem[];
  stories: PracticeItem[];
  activeTab: 'all' | 'grammar' | 'stories';
}

export const PracticeGrid = ({ 
  grammarTopics, 
  stories, 
  activeTab 
}: PracticeGridProps) => {
  const renderItems = () => {
    switch (activeTab) {
      case 'grammar':
        return grammarTopics.map(item => (
          <motion.div
            key={item.id}
            layout
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            <GrammarTopicCard topic={item} />
          </motion.div>
        ));
      case 'stories':
        return stories.map(item => (
          <motion.div
            key={item.id}
            layout
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            <StoryCard story={item as any} />
          </motion.div>
        ));
      default:
        return [
          ...grammarTopics.map(item => (
            <motion.div
              key={`grammar-${item.id}`}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <GrammarTopicCard topic={item} />
            </motion.div>
          )),
          ...stories.map(item => (
            <motion.div
              key={`story-${item.id}`}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <StoryCard item={item} />
            </motion.div>
          ))
        ];
    }
  };

  const items = renderItems();

  return (
    <div className="min-h-[500px]">
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
          layout
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {items}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};