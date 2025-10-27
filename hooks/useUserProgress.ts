import { useState } from 'react';
import { practiceService } from '../services/practiceService';
import { PracticeItemType } from '@/types/practice';

export const useUserProgress = () => {
  const [isUpdating, setIsUpdating] = useState(false);

  const updateUserProgress = async ({
    userId,
    itemId,
    itemType,
    correct
  }: {
    userId: string;
    itemId: string;
    itemType: PracticeItemType;
    correct: boolean;
  }): Promise<number> => {
    setIsUpdating(true);
    try {
      const result = await practiceService.submitPracticeAttempt({
        userId,
        itemId,
        itemType,
        correct
      });
      return result.xpEarned;
    } catch (error) {
      console.error('Failed to update progress:', error);
      return 0;
    } finally {
      setIsUpdating(false);
    }
  };

  return { updateUserProgress, isUpdating };
};