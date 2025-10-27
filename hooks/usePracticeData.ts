// hooks/usePracticeData.ts
import useSWR from 'swr';
import { PracticeData } from '@/types/practice';

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export const usePracticeData = () => {
  const { data, error, isLoading, mutate } = useSWR<PracticeData>(
    '/api/practice',
    fetcher,
    {
      revalidateOnFocus: false,
      dedupingInterval: 30000, // 30 seconds
      keepPreviousData: true,
    }
  );

  return {
    data,
    isLoading,
    isError: error,
    mutate,
  };
};