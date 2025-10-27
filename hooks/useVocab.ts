import useSWR, { mutate } from 'swr';
import { VocabWord, VocabProgress } from '../types';

const fetcher = (url: string) => fetch(url).then(res => res.json());

export function useVocab(filters: {
  theme?: string;
  difficulty?: string;
  level?: string;
  languageId?: number;
}) {
  const query = new URLSearchParams();
  
  if (filters.theme) query.append('theme', filters.theme);
  if (filters.difficulty) query.append('difficulty', filters.difficulty);
  if (filters.level) query.append('level', filters.level);
  if (filters.languageId) query.append('languageId', filters.languageId.toString());
  
  const { data, error, isLoading } = useSWR<VocabWord[]>(
    `/api/vocab?${query.toString()}`,
    fetcher
  );
  
  return {
    vocab: data || [],
    isLoading,
    isError: error
  };
}

export function useVocabById(id: string | null) {
  const { data, error, isLoading, mutate } = useSWR<VocabWord>(
    id ? `/api/vocab/${id}` : null,
    fetcher
  );
  
  return {
    vocab: data,
    isLoading,
    isError: error,
    mutate
  };
}

export async function updateVocabProgress(
  vocabId: string,
  mode: string,
  answer: string,
  correct: boolean
) {
  const response = await fetch(`/api/vocab/${vocabId}/progress`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ mode, answer, correct })
  });
  
  const result = await response.json();
  
  // Optimistically update the cache
  mutate(`/api/vocab/${vocabId}`, (data: any) => ({
    ...data,
    userProgress: result.progress
  }), false);
  
  return result;
}