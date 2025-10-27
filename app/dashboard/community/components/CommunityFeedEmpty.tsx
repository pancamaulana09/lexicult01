// components/community/CommunityFeedEmpty.tsx
'use client';

import { Button } from '@/components/ui/button';
import { Post } from '@/types/community';

interface CommunityFeedEmptyProps {
  onCreatePost: (post: Post) => void;
}

export function CommunityFeedEmpty({ onCreatePost }: CommunityFeedEmptyProps) {
  return (
    <div className="text-center py-12">
      <h3 className="text-xl font-semibold mb-2">No posts yet</h3>
      <p className="text-muted-foreground mb-4">
        Be the first to share something with the community!
      </p>
      <Button 
        variant="outline"
        onClick={() => document.getElementById('new-post-form')?.scrollIntoView({ behavior: 'smooth' })}
      >
        Create your first post
      </Button>
    </div>
  );
}