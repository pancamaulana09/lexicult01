// lib/xpCalculator.ts
export const calculateXp = (rating: number, difficulty: string): number => {
  const base = { EASY: 5, MEDIUM: 10, HARD: 15 }[difficulty] || 10;
  return rating === 3 ? base * 2 : rating === 2 ? base : rating === 1 ? Math.floor(base / 2) : 0;
};