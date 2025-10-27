// Leitner-inspired Spaced Repetition System

export function calculateNextReview(
  strength: number,
  attempts: number,
  correct: boolean
): Date {
  const now = new Date();
  
  // Base interval in days
  let interval = 1;
  
  // Increase interval based on strength and attempts
  if (attempts > 1) {
    interval = Math.pow(2, attempts - 1);
  }
  
  // Adjust based on correctness
  if (correct) {
    // Increase interval for correct answers
    interval *= strength;
  } else {
    // Decrease interval for incorrect answers
    interval = Math.max(1, interval * 0.5);
  }
  
  // Convert to milliseconds and add to current time
  const nextReview = new Date(now.getTime() + interval * 24 * 60 * 60 * 1000);
  return nextReview;
}