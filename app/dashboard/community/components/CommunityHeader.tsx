// components/community/CommunityHeader.tsx
'use client';

import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Maximize2, Minimize2 } from 'lucide-react';

interface CommunityHeaderProps {
  isExpanded: boolean;
  onToggleExpand: () => void;
}

export function CommunityHeader({ isExpanded, onToggleExpand }: CommunityHeaderProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="sticky top-0 z-10 bg-background/80 backdrop-blur-md border-b border-border/50 px-4 py-3 flex justify-between items-center"
    >
      <h1 className="text-xl font-bold">Home</h1>
      <Button 
        variant="ghost" 
        size="icon"
        onClick={onToggleExpand}
        className="hidden md:inline-flex"
      >
        {isExpanded ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
      </Button>
    </motion.div>
  );
}