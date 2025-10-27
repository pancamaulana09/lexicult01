import useSWR from 'swr';
import { TopicExamplesAndTips } from '@/services/grammarService';

const fetcher = (url: string) => fetch(url).then((res) => {
  if (!res.ok) throw new Error('Failed to fetch topic examples');
  return res.json();
});

interface UseGrammarExamplesOptions {
  topicId: string;
}

export function useGrammarExamples({ topicId }: UseGrammarExamplesOptions) {
  const { data, error, isLoading, mutate, isValidating } = useSWR<TopicExamplesAndTips>(
    topicId ? `/api/grammar/examples/${topicId}` : null,
    fetcher,
    {
      revalidateOnFocus: false,
      dedupingInterval: 300000, // 5 minutes cache for examples
      errorRetryCount: 3,
      refreshInterval: 0, // No auto-refresh for examples
      onError: (err) => {
        console.error('Error fetching grammar examples:', err);
      },
      onErrorRetry: (error, key, config, revalidate, { retryCount }) => {
        // Exponential backoff for retries
        if (retryCount >= 3) return;
        setTimeout(() => revalidate({ retryCount }), Math.pow(2, retryCount) * 1000);
      },
    }
  );

  return {
    examples: data?.examples || [],
    tips: data?.tips || [],
    topicTitle: data?.topicTitle,
    isLoading,
    isValidating,
    isError: !!error,
    error: error?.message,
    mutate,
  };
}