import useSWR from 'swr';
import { XPEvent } from '../types';

const fetcher = (url: string) => fetch(url).then(res => res.json());

export function useXP() {
  const { data, error, isLoading } = useSWR<XPEvent[]>('/api/xp/history', fetcher);
  
  return {
    history: data || [],
    isLoading,
    isError: error
  };
}

export async function grantXP(amount: number, description: string) {
  // In a real implementation, this would call an API endpoint
  // For now, we'll just simulate it
  console.log(`Granted ${amount} XP for: ${description}`);
}