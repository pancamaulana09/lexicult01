import useSWR from 'swr';
import { GrammarTopicDetail } from '@/services/grammarService';

const fetcher = (url: string) => fetch(url).then((res) => {
  if (!res.ok) throw new Error('Failed to fetch grammar topic');
  return res.json();
});

interface UseGrammarOptions {
  slug: string;
  userId?: number;
}

export function useGrammar({ slug, userId }: UseGrammarOptions) {
  const { data, error, isLoading, mutate } = useSWR<GrammarTopicDetail>(
    slug ? `/api/grammar/${slug}` : null,
    fetcher,
    {
      revalidateOnFocus: false,
      dedupingInterval: 30000, // 30s cache
      errorRetryCount: 3,
      refreshInterval: 60000, // Refresh every minute for progress updates
    }
  );

  const updateProgress = async (progress: Partial<NonNullable<GrammarTopicDetail['userProgress']>>) => {
    // Optimistically update the cache
    mutate(
      (currentData) => {
        if (!currentData) return currentData;
        return {
          ...currentData,
          userProgress: currentData.userProgress ? { ...currentData.userProgress, ...progress } : progress,
        };
      },
      false
    );

    // Trigger revalidation after optimistic update
    setTimeout(() => mutate(), 100);
  };

  return {
    grammar: data,
    isLoading,
    isError: !!error,
    error: error?.message,
    mutate,
    updateProgress,
  };
}
