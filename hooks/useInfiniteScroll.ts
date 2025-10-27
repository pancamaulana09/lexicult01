// hooks/useInfiniteScroll.ts
'use client';

import { useEffect } from 'react';

interface UseInfiniteScrollProps {
  onLoadMore: () => void;
  threshold?: number;
}

export function useInfiniteScroll({ onLoadMore, threshold = 1000 }: UseInfiniteScrollProps) {
  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + document.documentElement.scrollTop >=
        document.documentElement.offsetHeight - threshold
      ) {
        onLoadMore();
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [onLoadMore, threshold]);
}