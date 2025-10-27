import useSWR from 'swr';
import { GrammarTopicWithProgress } from '@/services/grammarService';

const fetcher = (url: string) => fetch(url).then((res) => {
  if (!res.ok) throw new Error('Failed to fetch grammar topics');
  return res.json();
});

interface UseGrammarTopicsOptions {
  languageId: number;
  level?: string;
  difficulty?: string;
  page?: number;
  limit?: number;
}

export function useGrammarTopics({
  languageId,
  level,
  difficulty,
  page = 1,
  limit = 20
}: UseGrammarTopicsOptions) {
  const queryParams = new URLSearchParams({
    languageId: languageId.toString(),
    ...(level && { level }),
    ...(difficulty && { difficulty }),
  });

  const { data, error, isLoading, mutate } = useSWR<{
    topics: GrammarTopicWithProgress[];
    languageId: number;
  }>(
    `/api/grammar/topics?${queryParams}`,
    fetcher,
    {
      revalidateOnFocus: false,
      dedupingInterval: 30000, // 30s cache
      errorRetryCount: 3,
      refreshInterval: 60000, // Refresh every minute for real-time updates
    }
  );

  const updateTopicProgress = async (topicId: string, progress: Partial<GrammarTopicWithProgress>) => {
    // Optimistically update the cache
    mutate(
      (currentData) => {
        if (!currentData) return currentData;
        return {
          ...currentData,
          topics: currentData.topics.map((topic) =>
            topic.id === topicId ? { ...topic, ...progress } : topic
          ),
        };
      },
      false
    );

    // Trigger revalidation after optimistic update
    setTimeout(() => mutate(), 100);
  };

  return {
    topics: data?.topics || [],
    languageId: data?.languageId,
    isLoading,
    isError: !!error,
    error: error?.message,
    mutate,
    updateTopicProgress,
  };
}