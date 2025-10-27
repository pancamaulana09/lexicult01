import { Difficulty, CEFRLevel } from '@/lib/generated/prisma';
import { XPCalculationConfig } from '@/types/practice';

export class XPService {
  private static config: XPCalculationConfig = {
    baseXP: {
      EASY: 10,
      MEDIUM: 20,
      HARD: 30
    },
    correctnessMultiplier: 1.5,
    streakBonus: 5,
    firstTimeBonus: 10
  };

  static calculateXP(
    difficulty: Difficulty,
    correct: boolean,
    isFirstTime: boolean,
    currentStreak: number
  ): number {
    let xp = this.config.baseXP[difficulty] || 10;
    
    if (correct) {
      xp *= this.config.correctnessMultiplier;
      
      if (isFirstTime) {
        xp += this.config.firstTimeBonus;
      }
      
      if (currentStreak > 1) {
        xp += Math.min(currentStreak * this.config.streakBonus, 50); // Cap at 50 bonus XP
      }
    }
    
    return Math.round(xp);
  }
}