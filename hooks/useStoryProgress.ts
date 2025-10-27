import useSWR from 'swr';
import { StoryProgress } from '@/types/story';

interface ProgressUpdate {
  completed?: boolean;
  currentPage?: number;
  totalPages?: number;
  timeSpent?: number;
}

export function useStoryProgress(storySlug: string | null) {
  const { data, error, isLoading, mutate } = useSWR<StoryProgress>(
    storySlug ? `/api/stories/${storySlug}/progress` : null,
    fetcher
  );
  
  const updateProgress = async (progress: ProgressUpdate) => {
    if (!storySlug) return;
    
    try {
      const response = await fetch(`/api/stories/${storySlug}/progress`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ progress })
      });
      
      if (!response.ok) throw new Error('Failed to update progress');
      
      // Revalidate the data
      mutate();
    } catch (error) {
      console.error('Failed to update story progress:', error);
    }
  };
  
  return {
    progress: data,
    isLoading,
    isError: error,
    updateProgress,
    mutate
  };
}

const fetcher = (url: string) => fetch(url).then(res => res.json());