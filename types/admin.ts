// src/types/admin.ts
import { z } from "zod";
import {
  CEFRLevel,
  Difficulty,
  LearningGoal,
  LearningStyle,
} from "@/lib/generated/prisma";

// --- Stories ---
export const StorySchema = z.object({
  title: z.string().min(1, "Title is required"),
  slug: z.string().min(1, "Slug is required"),
  description: z.string().optional(),
  content: z.string().min(1, "Content is required"),
  translation: z.string().optional(),
  level: z.nativeEnum(CEFRLevel),
  difficulty: z.nativeEnum(Difficulty),
  tags: z.array(z.string()),
  languageId: z.number(),
  audioUrl: z.string().url().optional().or(z.literal("")),
  imageUrl: z.string().url().optional().or(z.literal("")),
  quizzes: z.array(
    z.object({
      question: z.string().min(1),
      options: z.array(z.string().min(1)),
      answer: z.string().min(1),
      explanation: z.string().optional(),
      difficulty: z.nativeEnum(Difficulty).optional(),
    })
  ).optional(),
  vocabLinks: z.array(
    z.object({
      vocabId: z.string(),
    })
  ).optional(),
  grammarLinks: z.array(
    z.object({
      grammarId: z.string(),
      questionId: z.string().optional().nullable(),
    })
  ).optional(),
});

export type StoryFormData = z.infer<typeof StorySchema>;

// --- Grammar ---
export const GrammarSchema = z.object({
  title: z.string().min(1),
  slug: z.string().min(1),
  shortDesc: z.string().min(1),
  fullDesc: z.string().min(1),
  level: z.nativeEnum(CEFRLevel),
  difficulty: z.nativeEnum(Difficulty),
  category: z.string().optional(),
  tags: z.array(z.string()),
  relatedTopics: z.array(z.string()),
  languageId: z.number(),
  examples: z.array(
    z.object({
      sentence: z.string(),
      translation: z.string(),
      explanation: z.string().optional(),
    })
  ).optional(),
  tips: z.array(
    z.object({
      tip: z.string(),
    })
  ).optional(),
  quizzes: z.array(
    z.object({
      title: z.string(),
      description: z.string().optional(),
      questions: z.array(
        z.object({
          question: z.string(),
          options: z.array(z.string()),
          answer: z.string(),
        })
      ),
    })
  ).optional(),
});

export type GrammarFormData = z.infer<typeof GrammarSchema>;

// --- Vocab ---
export const VocabSchema = z.object({
  term: z.string().min(1),
  slug: z.string().min(1),
  translation: z.string().min(1),
  phonetic: z.string().optional(),
  partOfSpeech: z.string().optional(),
  gender: z.string().optional(),
  definition: z.string().optional(),
  example: z.string().optional(),
  exampleTranslation: z.string().optional(),
  audioUrl: z.string().url().optional().or(z.literal("")),
  imageUrl: z.string().url().optional().or(z.literal("")),
  level: z.nativeEnum(CEFRLevel),
  difficulty: z.nativeEnum(Difficulty),
  tags: z.array(z.string()),
  languageId: z.number(),
});

export type VocabFormData = z.infer<typeof VocabSchema>;

// --- Posts ---
export const PostSchema = z.object({
  userId: z.number(),
  content: z.string().min(1),
  language: z.string().optional(),
  tags: z.array(z.string()),
});

export type PostFormData = z.infer<typeof PostSchema>;

// --- Languages ---
export const LanguageSchema = z.object({
  code: z.string().min(2).max(5),
  name: z.string().min(1),
});

export type LanguageFormData = z.infer<typeof LanguageSchema>;

// --- Users ---
export const UserSchema = z.object({
  email: z.string().email(),
  name: z.string().optional(),
  displayName: z.string().min(1),
  role: z.enum(["USER", "ADMIN"]),
  bio: z.string().optional(),
  location: z.string().optional(),
  age: z.number().positive().optional(),
  learningGoal: z.nativeEnum(LearningGoal).optional(),
  learningStyle: z.array(z.nativeEnum(LearningStyle)).optional(),
});

export type UserFormData = z.infer<typeof UserSchema>;

// types/admin.ts
export interface AdminAnalytics {
  users: {
    total: number;
    activeToday: number;
    newThisWeek: number;
    growthRate: number;
  };
  content: {
    stories: number;
    grammarTopics: number;
    vocabWords: number;
    posts: number;
  };
  engagement: {
    dailyActiveUsers: number;
    weeklyActiveUsers: number;
    monthlyActiveUsers: number;
    avgSessionTime: number;
  };
  performance: {
    apiResponseTime: number;
    databaseLoad: number;
    cacheHitRate: number;
  };
}

export interface ChartDataPoint {
  date: string;
  value: number;
  label?: string;
}

export interface UserGrowthData {
  date: string;
  newUsers: number;
  activeUsers: number;
}

export interface ContentDistribution {
  type: string;
  count: number;
  color: string;
}

export interface RecentActivity {
  id: string;
  type: 'user' | 'content' | 'engagement';
  title: string;
  description: string;
  timestamp: string;
  user?: {
    name: string;
    avatar: string;
  };
}