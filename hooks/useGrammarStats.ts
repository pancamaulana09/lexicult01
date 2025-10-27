import useSWR from 'swr';
import { UserGrammarStats } from '@/services/grammarService';

const fetcher = (url: string) => fetch(url).then((res) => {
  if (!res.ok) throw new Error('Failed to fetch grammar stats');
  return res.json();
});

interface UseGrammarStatsOptions {
  languageId: number;
}

export function useGrammarStats({ languageId }: UseGrammarStatsOptions) {
  const { data, error, isLoading, mutate } = useSWR<UserGrammarStats>(
    `/api/grammar/stats?languageId=${languageId}`,
    fetcher,
    {
      revalidateOnFocus: false,
      dedupingInterval: 60000, // 1 minute cache for stats
      errorRetryCount: 3,
      refreshInterval: 120000, // Refresh every 2 minutes for real-time updates
      onError: (err) => {
        console.error('Error fetching grammar stats:', err);
      },
      onErrorRetry: (error, key, config, revalidate, { retryCount }) => {
        // Exponential backoff for retries
        if (retryCount >= 3) return;
        setTimeout(() => revalidate({ retryCount }), Math.pow(2, retryCount) * 1000);
      },
    }
  );

  const updateStats = async (updates: Partial<UserGrammarStats>) => {
    // Optimistically update the cache
    mutate(
      (currentData) => {
        if (!currentData) return currentData;
        return { ...currentData, ...updates };
      },
      false
    );

    // Trigger revalidation after optimistic update
    setTimeout(() => mutate(), 100);
  };

  return {
    stats: data,
    isLoading,
    isError: !!error,
    error: error?.message,
    mutate,
    updateStats,
  };
}