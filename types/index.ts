import { LucideIcon } from "lucide-react";

// ---- User Types ----

export interface User {
  name: string;
  level: Level;
  xp: number;
  avatar?: string;
}

export interface UserProgress {
  level: Level | "Welcome";
  studyStreak: number;
  wordsLearned: number;
}

export interface Friend {
  name: string;
  status: "online" | "offline";
  activity: string;
}

// ---- Message & Chat ----

export interface Message {
  id: string;
  role: "user" | "bot";
  text: string;
  timestamp: Date;
  isTyping?: boolean;
  level?: Level | "Welcome";
  category?: string;
  hasAudio?: boolean;
}

export interface ChatSession {
  id: string;
  title: string;
  lastMessage: string;
  timestamp: Date;
  level: Level | "Welcome";
  category: string;
}

// ---- Learning System ----

export interface LearningModule {
  title: string;
  description: string;
  progress: string;
  level: Level;
  color: string;
  icon: LucideIcon | JSX.Element;
}

export interface PromptTemplate {
  id: string;
  title: string;
  description: string;
  prompt: string;
  category: string;
  level: Level;
  icon: LucideIcon | JSX.Element;
}

export interface InteractiveFeature {
  title: string;
  description: string;
  type: string;
  color: string;
}

// ---- UI & Device ----

export type DeviceType = "mobile" | "tablet" | "desktop";
export type Theme = "light" | "dark";
export type Level = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";

// ---- Style Mapping ----

export const levelColors: Record<Level | "Welcome", string> = {
  A1: "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400",
  A2: "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400",
  B1: "bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400",
  B2: "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400",
  C1: "bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400",
  C2: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/20 dark:text-indigo-400",
  Welcome: "bg-gray-100 text-gray-700 dark:bg-slate-800 dark:text-slate-200"
};

