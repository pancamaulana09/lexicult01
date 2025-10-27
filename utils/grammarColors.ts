// src/utils/grammarColors.ts

// Return a color string for difficulty levels
export function getDifficultyColor(difficulty: 'EASY' | 'MEDIUM' | 'HARD' | string) {
  switch (difficulty) {
    case 'EASY':
      return '#10B981'; // green
    case 'MEDIUM':
      return '#F59E0B'; // yellow/orange
    case 'HARD':
      return '#EF4444'; // red
    default:
      return '#6B7280'; // gray for unknown
  }
}

// Return a color string for CEFR levels
export function getLevelColor(level: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2' | string) {
  switch (level) {
    case 'A1':
      return '#3B82F6'; // blue
    case 'A2':
      return '#2563EB'; // darker blue
    case 'B1':
      return '#6366F1'; // indigo
    case 'B2':
      return '#8B5CF6'; // violet
    case 'C1':
      return '#D946EF'; // pink/purple
    case 'C2':
      return '#EC4899'; // rose
    default:
      return '#6B7280'; // gray
  }
}
