// types/onboarding.d.ts
import { CEFRLevel, LearningGoal, LearningStyle } from '@prisma/client';

export type OnboardingData = {
  targetLanguages: string[];
  currentLevel: CEFRLevel;
  learningGoal: LearningGoal;
  dailyStudyTime: number;
  age: number | null;
  learningStyle: LearningStyle[];
};