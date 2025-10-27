// features/german-chat/UserProgress.tsx
"use client";

import { Award, Brain } from "lucide-react";
import { levelColors } from "@/lib/constants";

interface UserProgressProps {
  userLevel: string;
  studyStreak: number;
  wordsLearned: number;
}

export default function UserProgress({ userLevel, studyStreak, wordsLearned }: UserProgressProps) {
  return (
    <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 dark:from-blue-500/20 dark:to-purple-500/20 p-3 rounded-lg mb-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium">Level Anda</span>
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${levelColors[userLevel]}`}>
          {userLevel}
        </span>
      </div>
      <div className="flex items-center justify-between text-sm text-slate-600 dark:text-slate-400">
        <div className="flex items-center space-x-1">
          <Award className="w-4 h-4" />
          <span>{studyStreak} hari</span>
        </div>
        <div className="flex items-center space-x-1">
          <Brain className="w-4 h-4" />
          <span>{wordsLearned} kata</span>
        </div>
      </div>
    </div>
  );
}