"use client";

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useUser } from '@clerk/nextjs';
import useSWRInfinite from 'swr/infinite';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUp } from 'lucide-react';

import { CommunityHeader } from './components/CommunityHeader';
import { CommunityFeed } from './components/CommunityFeed';
import { CommunityEmptyState } from './components/CommunityEmptyState';
import { CommunitySkeleton } from './components/CommunitySkeleton';
import TagFilter from './components/TagFilter';
import NewPostForm from './components/NewPostForm';
import { Post } from '@/types/community';
import { useInfiniteScroll } from '@/hooks/useInfiniteScroll';

const fetcher = (url: string) => fetch(url).then(res => res.json());

export default function CommunityPage() {
  const { isLoaded, isSignedIn, user } = useUser();
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [isExpanded, setIsExpanded] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);

  const getKey = useCallback(
    (pageIndex: number, previousPageData: any) => {
      if (previousPageData && !previousPageData.hasNextPage) return null;
      const cursor = previousPageData?.nextCursor;
      const params = new URLSearchParams({
        limit: '10',
        ...(cursor ? { cursor } : {}),
        ...(selectedTag ? { tag: selectedTag } : {}),
      });
      return `/api/user/posts?${params}`;
    },
    [selectedTag]
  );

  const { data, error, size, setSize, isValidating } = useSWRInfinite(getKey, fetcher, {
    revalidateFirstPage: false,
  });

  const isLoadingInitialData = useMemo(() => !data && !error, [data, error]);
  const isEmpty = useMemo(() => data?.[0]?.posts?.length === 0, [data]);
  const isReachingEnd = useMemo(
    () => isEmpty || (data && data[data.length - 1]?.hasNextPage === false),
    [isEmpty, data]
  );

  useEffect(() => {
    if (data) setPosts(data.flatMap(page => page.posts || []));
  }, [data]);

  const handleNewPost = useCallback((newPost: Post) => {
    setPosts(prev => [newPost, ...prev]);
    toast.success('Post created successfully!', { duration: 2000 });
  }, []);

  const handleWebSocketMessage = useCallback((message: any) => {
    switch (message.event) {
      case 'POST_CREATED':
        setPosts(prev => [message.data, ...prev]);
        toast('New post added!', {
          description: message.data.user.displayName + ' just posted',
          duration: 3000,
        });
        break;
      case 'LIKE_ADDED':
      case 'LIKE_REMOVED':
        setPosts(prev =>
          prev.map(post =>
            post.id === message.data.postId
              ? {
                  ...post,
                  _count: { ...post._count, likes: message.data.likeCount },
                  likes: message.data.likes || post.likes,
                }
              : post
          )
        );
        break;
      case 'COMMENT_ADDED':
        setPosts(prev =>
          prev.map(post =>
            post.id === message.data.postId
              ? { ...post, _count: { ...post._count, comments: post._count.comments + 1 } }
              : post
          )
        );
        break;
    }
  }, []);

  // WebSocket is commented out for now - will be implemented later
  // useWebSocket({ userId: user?.id, onMessage: handleWebSocketMessage });

  useInfiniteScroll({
    onLoadMore: () => {
      if (!isValidating && !isReachingEnd) setSize(size + 1);
    },
    threshold: 1000,
  });

  useEffect(() => {
    const handleScroll = () => setShowScrollTop(window.scrollY > 400);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  if (!isLoaded) {
    return (
      <div className="flex justify-center min-h-[calc(100vh-16px)]">
        <CommunitySkeleton />
      </div>
    );
  }

  if (!isSignedIn) return <CommunityEmptyState onSignIn={() => {}} />;

  return (
    <div className="flex flex-col lg:flex-row justify-center min-h-[calc(100vh-16px)] px-4 md:px-6 lg:px-8 gap-6 relative">
      

      {/* Main Feed */}
      <main className="flex-1 max-w-2xl w-full space-y-4">
        <CommunityHeader isExpanded={isExpanded} onToggleExpand={() => setIsExpanded(!isExpanded)} />
        <div className="border-b border-border/50">
          <NewPostForm onPostCreated={handleNewPost} />
          <div className="px-2 md:px-4 pb-3">
            <TagFilter selectedTag={selectedTag} onTagSelect={setSelectedTag} />
          </div>
        </div>

        <CommunityFeed
          posts={posts}
          isLoading={isLoadingInitialData || isValidating}
          isEmpty={isEmpty && !isLoadingInitialData}
          isReachingEnd={isReachingEnd || false}
          onNewPost={handleNewPost}
        />
      </main>


      {/* Scroll-to-top bubble */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.3 }}
            onClick={scrollToTop}
            className="fixed bottom-6 right-6 z-50 flex items-center justify-center w-12 h-12 rounded-full bg-accent text-white shadow-lg hover:bg-accent/90 focus:outline-none"
          >
            <ArrowUp className="w-5 h-5" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
