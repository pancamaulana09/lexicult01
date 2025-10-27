// components/navbar/NavbarSocial.tsx
'use client';

import { memo, useMemo } from 'react';
import useSWR from 'swr';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { UserSearch } from '../UserSearch';
import { MemoizedUsers, MemoizedMessageCircle, MemoizedUser } from './Icons';

const fetcher = (url: string) => fetch(url).then((r) => r.json());

interface SocialStats {
  followers: number;
  following: number;
}

export const NavbarSocial = memo(() => {
  const { data, isLoading, error } = useSWR<SocialStats>('/api/user/social', fetcher, {
    revalidateOnFocus: false,
    refreshInterval: 60000, // Refresh every minute
  });

  const stats = useMemo(() => ({
    followers: data?.followers ?? 0,
    following: data?.following ?? 0,
  }), [data]);

  const totalConnections = useMemo(() =>
    stats.followers + stats.following,
    [stats]
  );

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="rounded-full px-2 sm:px-3 flex items-center gap-1.5 hover:bg-accent transition-colors relative group"
          aria-label={`Social connections: ${stats.followers} followers, ${stats.following} following`}
        >
          <motion.div
            whileHover={{ scale: 1.1 }}
            transition={{ type: "spring", stiffness: 400, damping: 17 }}
          >
            <MemoizedUsers className="h-4 w-4 text-blue-500 group-hover:text-blue-400 transition-colors" />
          </motion.div>
          <span className="hidden sm:inline text-sm font-medium tabular-nums">
            {isLoading ? '...' : stats.followers}
          </span>
          {totalConnections > 0 && (
            <Badge
              variant="secondary"
              className="absolute -top-1 -right-1 h-4 w-4 rounded-full p-0 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
            >
              {totalConnections > 9 ? '9+' : totalConnections}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className="w-80 sm:w-96 overflow-hidden shadow-xl border-0 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80"
        sideOffset={10}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.2 }}
          className="p-0"
        >
          {/* Header */}
          <div className="p-4 border-b">
            <div className="flex items-center gap-3">
              <motion.div
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              >
                <MemoizedUsers className="h-5 w-5 text-primary" />
              </motion.div>
              <div>
                <DropdownMenuLabel className="text-base font-semibold p-0">
                  Social Network
                </DropdownMenuLabel>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Connect with fellow learners
                </p>
              </div>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="p-4">
            <div className="grid grid-cols-2 gap-3 mb-4">
              <motion.div
                className="flex flex-col items-center p-4 rounded-xl bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950/50 dark:to-blue-900/50 border border-blue-200/50 dark:border-blue-800/50 hover:shadow-md transition-all cursor-default group"
                whileHover={{ scale: 1.02 }}
                transition={{ type: "spring", stiffness: 400, damping: 17 }}
              >
                <div className="flex items-center gap-2 text-sm font-semibold text-blue-700 dark:text-blue-300 mb-1">
                  <MemoizedUser className="h-4 w-4" />
                  <span className="tabular-nums">
                    {isLoading ? <Skeleton className="h-4 w-8" /> : stats.followers}
                  </span>
                </div>
                <span className="text-xs text-blue-600/70 dark:text-blue-400/70 font-medium">
                  Followers
                </span>
              </motion.div>

              <motion.div
                className="flex flex-col items-center p-4 rounded-xl bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950/50 dark:to-green-900/50 border border-green-200/50 dark:border-green-800/50 hover:shadow-md transition-all cursor-default group"
                whileHover={{ scale: 1.02 }}
                transition={{ type: "spring", stiffness: 400, damping: 17 }}
              >
                <div className="flex items-center gap-2 text-sm font-semibold text-green-700 dark:text-green-300 mb-1">
                  <MemoizedUsers className="h-4 w-4" />
                  <span className="tabular-nums">
                    {isLoading ? <Skeleton className="h-4 w-8" /> : stats.following}
                  </span>
                </div>
                <span className="text-xs text-green-600/70 dark:text-green-400/70 font-medium">
                  Following
                </span>
              </motion.div>
            </div>

            {error && (
              <div className="text-center text-sm text-destructive mb-4 p-2 bg-destructive/10 rounded-lg">
                Failed to load social stats
              </div>
            )}

            <DropdownMenuSeparator className="my-4" />

            {/* Search Section */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 bg-primary rounded-full animate-pulse" />
                <p className="text-sm font-medium text-foreground">
                  Find Study Buddies
                </p>
              </div>
              <div className="bg-muted/50 p-3 rounded-lg border">
                <UserSearch />
              </div>
            </div>

            <DropdownMenuSeparator className="my-4" />

            {/* CTA Button */}
            <DropdownMenuItem asChild>
              <Link
                href="/community"
                className="group flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-primary to-primary/90 px-4 py-3 text-sm font-medium text-primary-foreground hover:from-primary/90 hover:to-primary/80 focus:from-primary/90 focus:to-primary/80 active:scale-[0.98] transition-all shadow-sm hover:shadow-md"
              >
                <motion.div
                  whileHover={{ rotate: 15 }}
                  transition={{ type: "spring", stiffness: 400, damping: 17 }}
                >
                  <MemoizedMessageCircle className="h-4 w-4" />
                </motion.div>
                <span>Join Community</span>
              </Link>
            </DropdownMenuItem>
          </div>
        </motion.div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
});

NavbarSocial.displayName = 'NavbarSocial';