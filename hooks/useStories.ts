import useSWR from 'swr';
import { Story } from '@/types/story';

interface UseStoriesOptions {
  level?: string;
  difficulty?: string;
  languageId?: number;
  limit?: number;
  offset?: number;
  search?: string;
  bookmarked?: boolean;
}

export function useStories(options: UseStoriesOptions = {}) {
  const {
    level,
    difficulty,
    languageId = 1,
    limit = 20,
    offset = 0,
    search,
    bookmarked
  } = options;

  const query = new URLSearchParams({
    ...(level && level !== 'ALL' && { level }),
    ...(difficulty && difficulty !== 'ALL' && { difficulty }),
    ...(search && { search }),
    ...(bookmarked && { bookmarked: 'true' }),
    languageId: languageId.toString(),
    limit: limit.toString(),
    offset: offset.toString()
  });

  const { data, error, isLoading, mutate } = useSWR<{
    stories: Story[];
    totalCount: number;
  }>(`/api/stories?${query.toString()}`, fetcher, {
    revalidateOnFocus: false,
    revalidateOnReconnect: true,
    dedupingInterval: 5000, // 5 seconds
    revalidateOnMount: true,
    revalidateIfStale: false,
    focusThrottleInterval: 10000,
  });

  return {
    stories: data?.stories || [],
    totalCount: data?.totalCount || 0,
    isLoading,
    isError: error,
    mutate
  };
}

const fetcher = (url: string) => fetch(url).then(res => res.json());