// app/profile/[username]/components/StatsSection.tsx
"use client";

import clsx from "clsx";

// Legacy interface for compatibility
interface LegacyUserProfile {
  wordsLearned: number;
  storiesCompleted: number;
  grammarModules: number;
  streak: number;
}

export default function StatsSection({ user }: { user: LegacyUserProfile }) {
  const stats = [
    { label: "Kata Dipelajari", value: user.wordsLearned.toLocaleString() },
    { label: "Cerita Selesai", value: user.storiesCompleted },
    { label: "Modul Tata Bahasa", value: user.grammarModules },
    { label: "Streak Hari", value: `${user.streak} hari` },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 divide-x divide-border border-t  border-border my-6">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className={clsx(
            "flex flex-col items-center justify-center p-4 text-center transition-colors hover:bg-muted/30"
          )}
        >
          <p className="text-2xl font-bold">{stat.value}</p>
          <p className="text-sm text-muted-foreground">{stat.label}</p>
        </div>
      ))}
    </div>
  );
}
