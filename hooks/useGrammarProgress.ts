import useSWR from 'swr';

const fetcher = (url: string) => fetch(url).then((res) => {
  if (!res.ok) throw new Error('Failed to fetch grammar progress');
  return res.json();
});

interface GrammarProgress {
  id: string;
  userId: number;
  grammarId: string;
  score: number;
  completed: boolean;
  attempts: number;
  xpEarned: number;
  lastReviewedAt: Date | null;
  completedAt: Date | null;
  strength: number;
  nextReviewAt: Date | null;
}

interface UseGrammarProgressOptions {
  userId: number;
  languageId: number;
}

export function useGrammarProgress({ userId, languageId }: UseGrammarProgressOptions) {
  const { data, error, isLoading, mutate } = useSWR<{
    progress: GrammarProgress[];
    total: number;
  }>(
    `/api/grammar/progress?userId=${userId}&languageId=${languageId}`,
    fetcher,
    {
      revalidateOnFocus: false,
      dedupingInterval: 30000, // 30s cache
      errorRetryCount: 3,
      refreshInterval: 60000, // Refresh every minute for real-time updates
      onError: (err) => {
        console.error('Error fetching grammar progress:', err);
      },
    }
  );

  const updateProgress = async (grammarId: string, updates: Partial<GrammarProgress>) => {
    // Optimistically update the cache
    mutate(
      (currentData) => {
        if (!currentData) return currentData;
        return {
          ...currentData,
          progress: currentData.progress.map((item) =>
            item.grammarId === grammarId ? { ...item, ...updates } : item
          ),
        };
      },
      false
    );

    // Trigger revalidation after optimistic update
    setTimeout(() => mutate(), 100);
  };

  const getProgressForTopic = (topicId: string) => {
    return data?.progress.find((item) => item.grammarId === topicId) || null;
  };

  const getOverallProgress = () => {
    if (!data?.progress.length) return { completed: 0, total: 0, percentage: 0 };

    const completed = data.progress.filter((item) => item.completed).length;
    const total = data.progress.length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

    return { completed, total, percentage };
  };

  return {
    progress: data?.progress || [],
    total: data?.total || 0,
    isLoading,
    isError: !!error,
    error: error?.message,
    mutate,
    updateProgress,
    getProgressForTopic,
    getOverallProgress,
  };
}