import useSWR from 'swr/immutable';
import { Story } from '@/types/story';

export function useStory(slug: string | null) {
  const { data, error, isLoading, mutate } = useSWR<Story>(
    slug ? `/api/stories/${slug}` : null,
    fetcher
  );
  
  return {
    story: data,
    isLoading,
    isError: error,
    mutate
  };
}

const fetcher = (url: string) => fetch(url).then(res => res.json());