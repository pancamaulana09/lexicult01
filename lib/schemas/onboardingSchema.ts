// lib/schemas/onboardingSchema.ts
import { z } from 'zod';
import { CEFRLevel, LearningGoal, LearningStyle } from "@prisma/client";

const learningGoalEnum = z.nativeEnum(LearningGoal, {
  errorMap: () => ({ message: "Tujuan belajar tidak valid" }),
});
const learningStyleEnum = z.nativeEnum(LearningStyle, {
  errorMap: () => ({ message: "Gaya belajar tidak valid" }),
});
const cefrLevelEnum = z.nativeEnum(CEFRLevel, {
  errorMap: () => ({ message: "Level bahasa tidak valid" }),
});

export const onboardingSchema = z.object({
  targetLanguages: z
    .array(z.string())
    .min(1, 'Pilih minimal 1 bahasa')
    .max(3, 'Maksimal 3 bahasa'),
  currentLevel: cefrLevelEnum,
  learningGoal: learningGoalEnum,
  dailyStudyTime: z.coerce.number().min(5, { message: "Minimal 5 menit" }).max(60, { message: "Maksimal 60 menit" }),
  age: z.number().int().min(13, "Minimal usia 13 tahun").max(100, "Maksimal usia 100 tahun").optional().nullable(),
  learningStyle: z.array(learningStyleEnum).min(1, 'Pilih minimal 1 gaya belajar').max(2, 'Maksimal 2 gaya belajar'),
});

export type OnboardingFormData = z.infer<typeof onboardingSchema>;
