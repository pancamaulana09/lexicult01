// components/community/CommunityFeed.tsx
'use client';

import { AnimatePresence, motion } from 'framer-motion';
import PostCard from './PostCard';
import { CommunitySkeleton } from './CommunitySkeleton';
import { CommunityFeedEnd } from './CommunityFeedEnd';
import { CommunityFeedEmpty } from './CommunityFeedEmpty';
import { Post } from '@/types/community';

interface CommunityFeedProps {
  posts: Post[];
  isLoading: boolean;
  isEmpty: boolean;
  isReachingEnd: boolean;
  onNewPost: (post: Post) => void;
}

export function CommunityFeed({
  posts,
  isLoading,
  isEmpty,
  isReachingEnd,
  onNewPost,
}: CommunityFeedProps) {
  // Optional: detect duplicate IDs for debugging
  const ids = posts.map((p) => p.id);
  const duplicates = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (duplicates.length) // console.loglogloglogwarn('Duplicate post IDs:', duplicates);

  return (
    <div className="divide-y divide-border/50">
      {/* Posts list with animations */}
      <AnimatePresence mode="popLayout" initial={false}>
        {posts.map((post, index) => (
          <motion.div
            key={`${post.id}-${index}`} // ensures uniqueness even if IDs repeat
            layout
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <PostCard post={post} />
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Skeleton loader while fetching */}
      {isLoading && <CommunitySkeleton />}

      {/* Empty state */}
      {!isLoading && isEmpty && <CommunityFeedEmpty onCreatePost={onNewPost} />}

      {/* End-of-feed marker */}
      {!isLoading && isReachingEnd && posts.length > 0 && <CommunityFeedEnd />}
    </div>
  );
}
