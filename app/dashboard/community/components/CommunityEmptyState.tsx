// components/community/CommunityEmptyState.tsx
'use client';

import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';

interface CommunityEmptyStateProps {
  onSignIn: () => void;
}

export function CommunityEmptyState({ onSignIn }: CommunityEmptyStateProps) {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen flex items-center justify-center"
    >
      <div className="text-center p-8">
        <h1 className="text-2xl font-bold mb-2">Join the Community</h1>
        <p className="text-muted-foreground mb-6">
          Sign in to create posts, like, and comment
        </p>
        <Button size="lg" className="bg-blue-500 hover:bg-blue-600">
          Sign In
        </Button>
      </div>
    </motion.div>
  );
}