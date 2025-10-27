import useSWR, { mutate } from 'swr';
import { VocabDeck, VocabWord } from '../types';

const fetcher = (url: string) => fetch(url).then(res => res.json());

export function useDecks() {
  const { data, error, isLoading } = useSWR<VocabDeck[]>('/api/decks', fetcher);
  
  return {
    decks: data || [],
    isLoading,
    isError: error
  };
}

export function useDeckReview(deckId: string | null) {
  const { data, error, isLoading } = useSWR<VocabWord[]>(
    deckId ? `/api/decks/${deckId}/review` : null,
    fetcher
  );
  
  return {
    vocab: data || [],
    isLoading,
    isError: error
  };
}

export async function completeDeck(deckId: string) {
  const response = await fetch(`/api/decks/${deckId}/complete`, {
    method: 'POST'
  });
  
  const result = await response.json();
  
  // Refresh decks to update completion status
  mutate('/api/decks');
  
  return result;
}