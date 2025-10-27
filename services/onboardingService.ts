// lib/services/onboardingService.ts
import { PrismaClient } from '@prisma/client';
import { OnboardingFormData } from '@/lib/schemas/onboardingSchema';
import { getLanguageIdMap } from '@/lib/services/languageService';

const prisma = new PrismaClient();

export class OnboardingService {
  static async completeOnboarding(clerkId: string, data: OnboardingFormData) {
    const user = await prisma.user.findUnique({
      where: { clerkId },
      include: { languages: true }
    });

    if (!user) throw new Error('User not found');

    // Update user
    await prisma.user.update({
      where: { clerkId },
      data: {
        age: data.age,
        learningGoal: data.learningGoal,
        learningStyle: data.learningStyle,
        onboarded: true,
        onboardingCompletedAt: new Date(),
        dailyGoal: data.dailyStudyTime,
      },
    });

    // Create UserLanguage entries for selected languages
    const languagePromises = data.targetLanguages.map((langCode) => {
      const languageId = LanguageCodeToIdMap[langCode];
      if (!languageId) throw new Error(`Language code ${langCode} not supported`);

      return prisma.userLanguage.upsert({
        where: {
          userId_languageId: {
            userId: user.id,
            languageId,
          },
        },
        update: {
          level: data.currentLevel,
          dailyGoal: data.dailyStudyTime,
        },
        create: {
          userId: user.id,
          languageId,
          level: data.currentLevel,
          dailyGoal: data.dailyStudyTime,
          xp: 0,
          streak: 0,
          longestStreak: 0,
          studyTime: 0,
        },
      });
    });

    await Promise.all(languagePromises);

    return { success: true };
  }
}

// Temporary map — you should query `Language` table dynamically
// But for performance, this is fine during onboarding
export const LanguageCodeToIdMap: Record<string, number> = {
  es: 1, // Spanish
  fr: 2, // French
  de: 3, // German
  ja: 4, // Japanese
  ko: 5, // Korean
  zh: 6, // Mandarin
  ar: 7, // Arabic
  ru: 8, // Russian
  it: 9, // Italian
  pt: 10, // Portuguese
};