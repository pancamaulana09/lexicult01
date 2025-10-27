// lib/srs.ts
export type SRSState = {
  interval: number;     // days
  ease: number;         // 1.3–2.5
  reps: number;
  lapses: number;
  due: Date;
};

const INITIAL_INTERVAL = 1; // days
const EASE_FACTOR = 2.5;

export const calculateNextReview = (
  rating: 0 | 1 | 2 | 3,
  current?: {
    interval?: number;
    ease?: number;
    reps?: number;
    lapses?: number;
  }
): SRSState => {
  const interval = current?.interval || 0;
  let ease = current?.ease || EASE_FACTOR;
  let reps = current?.reps || 0;
  let lapses = current?.lapses || 0;

  if (rating === 0) {
    // Again
    lapses++;
    ease = Math.max(1.3, ease - 0.2);
    reps = 0;
    return {
      interval: 1 / 24, // 1 hour
      ease,
      reps,
      lapses,
      due: new Date(Date.now() + 60 * 60 * 1000),
    };
  }

  if (rating === 1) {
    // Hard
    ease = Math.max(1.3, ease - 0.15);
    reps++;
    return {
      interval: Math.max(1, interval * 1.2),
      ease,
      reps,
      lapses,
      due: new Date(Date.now() + interval * 1.2 * 86400000),
    };
  }

  if (rating === 2) {
    // Good
    reps++;
    return {
      interval: interval === 0 ? 1 : interval * ease,
      ease,
      reps,
      lapses,
      due: new Date(Date.now() + (interval === 0 ? 1 : interval * ease) * 86400000),
    };
  }

  // Easy
  ease += 0.1;
  reps++;
  return {
    interval: (interval === 0 ? 1 : interval * ease) * 1.3,
    ease,
    reps,
    lapses,
    due: new Date(Date.now() + ((interval === 0 ? 1 : interval * ease) * 1.3) * 86400000),
  };
};