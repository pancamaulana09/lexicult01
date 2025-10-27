import useSWR from 'swr';

const fetcher = (url: string) => fetch(url).then((res) => {
  if (!res.ok) throw new Error('Failed to fetch grammar streak');
  return res.json();
});

interface GrammarStreak {
  currentStreak: number;
  longestStreak: number;
  lastActivityDate: string | null;
  streakStartDate: string | null;
  daysActiveThisWeek: number;
  weeklyGoal: number;
  isStreakActive: boolean;
  nextStreakMilestone: number;
}

interface UseGrammarStreakOptions {
  userId: number;
  languageId: number;
}

export function useGrammarStreak({ userId, languageId }: UseGrammarStreakOptions) {
  const { data, error, isLoading, mutate } = useSWR<GrammarStreak>(
    `/api/grammar/streak?userId=${userId}&languageId=${languageId}`,
    fetcher,
    {
      revalidateOnFocus: false,
      dedupingInterval: 30000, // 30s cache
      errorRetryCount: 3,
      refreshInterval: 300000, // Refresh every 5 minutes for streak updates
      onError: (err) => {
        console.error('Error fetching grammar streak:', err);
      },
    }
  );

  const updateStreak = async (activity: { type: 'quiz_completed' | 'topic_reviewed' | 'examples_viewed'; topicId?: string }) => {
    try {
      const response = await fetch('/api/grammar/streak/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          languageId,
          ...activity,
        }),
      });

      if (!response.ok) throw new Error('Failed to update streak');

      const updatedStreak = await response.json();

      // Update the cache with the new streak data
      mutate(updatedStreak, false);

      return updatedStreak;
    } catch (error) {
      console.error('Failed to update streak:', error);
      // Trigger revalidation to get latest data
      mutate();
      throw error;
    }
  };

  const getStreakStatus = () => {
    if (!data) return { status: 'unknown', message: 'Loading...' };

    const today = new Date().toDateString();
    const lastActivity = data.lastActivityDate ? new Date(data.lastActivityDate).toDateString() : null;

    if (!lastActivity) {
      return { status: 'inactive', message: 'Start your streak today!' };
    }

    if (lastActivity === today) {
      return { status: 'active', message: `Keep it up! Current streak: ${data.currentStreak} days` };
    }

    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toDateString();
    if (lastActivity === yesterday) {
      return { status: 'at_risk', message: 'Complete a quiz today to maintain your streak!' };
    }

    return { status: 'broken', message: 'Your streak has been reset. Start fresh today!' };
  };

  const getStreakProgress = () => {
    if (!data) return { current: 0, target: 7, percentage: 0 };

    const target = data.nextStreakMilestone || 7;
    const percentage = Math.min((data.currentStreak / target) * 100, 100);

    return {
      current: data.currentStreak,
      target,
      percentage: Math.round(percentage),
    };
  };

  return {
    streak: data,
    isLoading,
    isError: !!error,
    error: error?.message,
    mutate,
    updateStreak,
    getStreakStatus,
    getStreakProgress,
  };
}