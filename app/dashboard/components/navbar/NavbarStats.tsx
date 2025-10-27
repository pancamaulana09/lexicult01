// components/navbar/NavbarStats.tsx
'use client';

import { memo, useMemo } from 'react';
import useSWR from 'swr';
import { motion } from 'framer-motion';
import { MemoizedZap, MemoizedAward, MemoizedFire } from './Icons';
import { Skeleton } from '@/components/ui/skeleton';

const fetcher = async (url: string) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to fetch stats');
  return res.json();
};

interface UserStats {
  overview: {
    totalXp: number;
    level: string;
    totalStreak: number;
  };
}

const NavbarStatsComponent = memo(() => {
  const { data, error, isLoading } = useSWR<UserStats>('/api/user/stats', fetcher, {
    revalidateOnFocus: false,
    refreshInterval: 30000, // Refresh every 30 seconds
  });

  const stats = useMemo(() => ({
    xp: data?.overview?.totalXp ?? 0,
    level: data?.overview?.level || 'A1',
    streak: data?.overview?.totalStreak ?? 0,
  }), [data]);

  if (error) {
    return (
      <div className="hidden sm:flex items-center gap-2 rounded-lg bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive border border-destructive/20">
        <span>⚠️ Stats unavailable</span>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="hidden sm:flex items-center gap-2">
        <Skeleton className="h-8 w-20 rounded-md" />
        <Skeleton className="h-8 w-16 rounded-md" />
        <Skeleton className="h-8 w-14 rounded-md" />
      </div>
    );
  }

  return (
    <>
      {/* XP */}
      <motion.div
        className="hidden sm:flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-500/10 to-cyan-500/10 px-3 py-2 text-sm font-medium text-blue-600 dark:text-blue-400 border border-blue-500/20 hover:border-blue-500/40 transition-colors cursor-default"
        whileHover={{ scale: 1.02 }}
        transition={{ type: "spring", stiffness: 400, damping: 17 }}
      >
        <motion.div
          animate={{ rotate: [0, 5, -5, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        >
          <MemoizedZap />
        </motion.div>
        <span className="font-semibold tabular-nums">
          {stats.xp.toLocaleString()} XP
        </span>
      </motion.div>

      {/* Level */}
      <motion.div
        className="hidden sm:flex items-center gap-2 rounded-lg bg-gradient-to-r from-purple-500/10 to-pink-500/10 px-3 py-2 text-sm font-medium text-purple-600 dark:text-purple-400 border border-purple-500/20 hover:border-purple-500/40 transition-colors cursor-default"
        whileHover={{ scale: 1.02 }}
        transition={{ type: "spring", stiffness: 400, damping: 17 }}
      >
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        >
          <MemoizedAward />
        </motion.div>
        <span className="font-semibold">Level {stats.level}</span>
      </motion.div>

      {/* Streak */}
      <motion.div
        className="flex items-center gap-1 sm:gap-2 rounded-lg bg-gradient-to-r from-orange-500/10 to-red-500/10 px-2 sm:px-3 py-2 text-sm font-medium text-orange-600 dark:text-orange-400 border border-orange-500/20 hover:border-orange-500/40 transition-colors cursor-default"
        whileHover={{ scale: 1.02 }}
        transition={{ type: "spring", stiffness: 400, damping: 17 }}
      >
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            rotate: [0, 10, -10, 0]
          }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        >
          <MemoizedFire />
        </motion.div>
        <span className="hidden sm:inline font-semibold tabular-nums">
          {stats.streak} day{stats.streak !== 1 ? 's' : ''}
        </span>
        <span className="inline sm:hidden font-semibold tabular-nums">
          {stats.streak}
        </span>
      </motion.div>
    </>
  );
});

NavbarStatsComponent.displayName = 'NavbarStatsComponent';

export const NavbarStats = memo(NavbarStatsComponent);
