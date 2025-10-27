"use client";

import { Suspense, useState, useEffect, memo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import useSWR from "swr";
import dynamic from "next/dynamic";
import {
  Trophy,
  Medal,
  Award,
  Crown,
  Star,
  TrendingUp,
  Users,
  Target,
  Flame,
  BookOpen,
  Calendar,
  Filter,
  ChevronDown,
  ChevronUp,
  Zap
} from "lucide-react";

// UI Components
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

// Components
import LoadingState from "@/components/common/LoadingSpinner";
import ErrorState from "@/components/common/ErrorBoundary";

// Types
interface LeaderboardUser {
  id: number;
  displayName: string;
  imageUrl?: string;
  totalXp: number;
  totalStreak: number;
  longestStreak: number;
  studyTime: number;
  level: string;
  rank: number;
  languages: Array<{
    name: string;
    xp: number;
    level: string;
  }>;
  achievements: number;
  joinDate: string;
}

interface LeaderboardData {
  global: LeaderboardUser[];
  weekly: LeaderboardUser[];
  monthly: LeaderboardUser[];
  byLanguage: Record<string, LeaderboardUser[]>;
}

// Avatar image URL helper
const getAvatarUrl = (imageUrl?: string, username?: string) => {
  if (imageUrl && imageUrl.startsWith('http')) {
    return imageUrl;
  }
  return `https://api.dicebear.com/7.x/avataaars/svg?seed=${username || 'user'}`;
};

// Optimized fetcher with error handling
const fetcher = async (url: string) => {
  try {
    const res = await fetch(url, {
      next: { revalidate: 300 } // Cache for 5 minutes
    });
    if (!res.ok) throw new Error(`Failed to fetch: ${res.status}`);
    return res.json();
  } catch (error) {
    console.error('Fetch error:', error);
    throw error;
  }
};

// Rank Badge Component
const RankBadge = memo(function RankBadge({ rank }: { rank: number }) {
  const getRankConfig = (rank: number) => {
    if (rank === 1) return { icon: Crown, color: "text-yellow-500", bgColor: "bg-yellow-50 dark:bg-yellow-950", label: "1st" };
    if (rank === 2) return { icon: Medal, color: "text-gray-400", bgColor: "bg-gray-50 dark:bg-gray-950", label: "2nd" };
    if (rank === 3) return { icon: Award, color: "text-amber-600", bgColor: "bg-amber-50 dark:bg-amber-950", label: "3rd" };
    return { icon: Trophy, color: "text-blue-500", bgColor: "bg-blue-50 dark:bg-blue-950", label: `${rank}th` };
  };

  const config = getRankConfig(rank);
  const Icon = config.icon;

  return (
    <div className={`flex items-center gap-1 px-2 py-1 rounded-full ${config.bgColor}`}>
      <Icon className={`w-4 h-4 ${config.color}`} />
      <span className="text-sm font-semibold">{config.label}</span>
    </div>
  );
});

// User Card Component
const UserCard = memo(function UserCard({
  user,
  index,
  isCurrentUser = false
}: {
  user: LeaderboardUser;
  index: number;
  isCurrentUser?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
      whileHover={{ scale: 1.02 }}
      className={`group ${isCurrentUser ? 'ring-2 ring-blue-500 ring-opacity-50' : ''}`}
    >
      <Card className={`hover:shadow-lg transition-all duration-200 border-0 bg-gradient-to-r ${
        user.rank === 1 ? 'from-yellow-50 to-orange-50 dark:from-yellow-950 dark:to-orange-950' :
        user.rank === 2 ? 'from-gray-50 to-slate-50 dark:from-gray-950 dark:to-slate-950' :
        user.rank === 3 ? 'from-amber-50 to-yellow-50 dark:from-amber-950 dark:to-yellow-950' :
        'from-white to-gray-50 dark:from-gray-800 dark:to-gray-900'
      }`}>
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            {/* Rank */}
            <div className="flex-shrink-0">
              <RankBadge rank={user.rank} />
            </div>

            {/* Avatar */}
            <Avatar className="w-12 h-12 border-2 border-gray-200 dark:border-gray-700">
              <AvatarImage src={getAvatarUrl(user.imageUrl, user.displayName)} alt={user.displayName} />
              <AvatarFallback className="bg-gradient-to-br from-blue-400 to-purple-500 text-white">
                {user.displayName.charAt(0)}
              </AvatarFallback>
            </Avatar>

            {/* User Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-semibold text-sm truncate hover:underline cursor-pointer">
                  {user.displayName}
                  {isCurrentUser && <Badge variant="secondary" className="ml-2 text-xs">You</Badge>}
                </h3>
                <Badge variant="outline" className="text-xs">{user.level}</Badge>
              </div>

              <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Star className="w-3 h-3" />
                  {user.totalXp.toLocaleString()} XP
                </span>
                <span className="flex items-center gap-1">
                  <Flame className="w-3 h-3" />
                  {user.totalStreak} streak
                </span>
                <span className="flex items-center gap-1">
                  <BookOpen className="w-3 h-3" />
                  {Math.floor(user.studyTime / 60)}h
                </span>
              </div>

              {/* Languages */}
              <div className="flex gap-1 mt-2 flex-wrap">
                {user.languages.slice(0, 3).map((lang, idx) => (
                  <Badge key={idx} variant="secondary" className="text-xs">
                    {lang.name} {lang.level}
                  </Badge>
                ))}
                {user.languages.length > 3 && (
                  <Badge variant="secondary" className="text-xs">
                    +{user.languages.length - 3}
                  </Badge>
                )}
              </div>
            </div>

            {/* XP Score */}
            <div className="text-right flex-shrink-0">
              <div className="text-2xl font-bold text-primary">
                {user.totalXp.toLocaleString()}
              </div>
              <div className="text-xs text-muted-foreground">XP</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
});

// Top 3 Podium Component
const TopThreePodium = memo(function TopThreePodium({ users }: { users: LeaderboardUser[] }) {
  const topThree = users.slice(0, 3);

  return (
    <div className="grid grid-cols-3 gap-4 mb-8">
      {topThree.map((user, index) => {
        const positions = [1, 0, 2]; // 2nd, 1st, 3rd for visual layout
        const actualIndex = positions[index];
        const actualUser = users[actualIndex];

        return (
          <motion.div
            key={actualUser.id}
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.2, duration: 0.5 }}
            className={`text-center ${
              actualIndex === 0 ? 'order-2' : actualIndex === 1 ? 'order-1' : 'order-3'
            }`}
          >
            <div className={`relative ${
              actualIndex === 0 ? 'mb-8' : actualIndex === 1 ? 'mb-12' : 'mb-4'
            }`}>
              {/* Podium */}
              <div className={`h-${actualIndex === 0 ? '32' : actualIndex === 1 ? '40' : '24'} bg-gradient-to-t ${
                actualIndex === 0 ? 'from-yellow-400 to-yellow-300' :
                actualIndex === 1 ? 'from-gray-300 to-gray-200' :
                'from-amber-400 to-amber-300'
              } rounded-t-lg border-2 border-white shadow-lg`} />

              {/* Avatar */}
              <div className="absolute -top-6 left-1/2 transform -translate-x-1/2">
                <Avatar className="w-16 h-16 border-4 border-white shadow-lg">
                  <AvatarImage src={getAvatarUrl(actualUser.imageUrl, actualUser.displayName)} alt={actualUser.displayName} />
                  <AvatarFallback className="bg-gradient-to-br from-blue-400 to-purple-500 text-white text-xl">
                    {actualUser.displayName.charAt(0)}
                  </AvatarFallback>
                </Avatar>
              </div>

              {/* Crown for 1st place */}
              {actualIndex === 0 && (
                <div className="absolute -top-10 left-1/2 transform -translate-x-1/2">
                  <Crown className="w-8 h-8 text-yellow-500" />
                </div>
              )}
            </div>

            {/* User Info */}
            <div className="mt-2">
              <h3 className="font-bold text-sm truncate">{actualUser.displayName}</h3>
              <p className="text-2xl font-bold text-primary">{actualUser.totalXp.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground">XP</p>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
});

// Main Leaderboard Component
const LeaderboardContent = memo(function LeaderboardContent() {
  const [timeframe, setTimeframe] = useState<'global' | 'weekly' | 'monthly'>('global');
  const [language, setLanguage] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'xp' | 'streak' | 'studyTime'>('xp');

  const { data, error, isLoading } = useSWR('/api/leaderboard', fetcher, {
    revalidateOnFocus: false,
    revalidateOnReconnect: true,
    dedupingInterval: 300000, // 5 minutes
  });

  if (isLoading) return <div className="min-h-screen flex items-center justify-center"><LoadingState size={64} /></div>;
  if (error) return <div className="min-h-screen flex items-center justify-center"><div className="text-center p-8 bg-red-50 rounded-xl max-w-md"><h2 className="text-xl font-bold text-red-800 mb-2">Error</h2><p className="text-red-600">{error.message || "Failed to load leaderboard"}</p></div></div>;
  if (!data) return <div className="min-h-screen flex items-center justify-center"><div className="text-center p-8 bg-gray-50 rounded-xl max-w-md"><h2 className="text-xl font-bold text-gray-800 mb-2">No Data</h2><p className="text-gray-600">No leaderboard data available</p></div></div>;

  const leaderboardData: LeaderboardData = data;
  const currentData = timeframe === 'global' ? leaderboardData.global :
                     timeframe === 'weekly' ? leaderboardData.weekly :
                     leaderboardData.monthly;

  const filteredData = language === 'all' ? currentData :
    currentData.filter(user =>
      user.languages.some(lang => lang.name.toLowerCase() === language.toLowerCase())
    );

  const sortedData = [...filteredData].sort((a, b) => {
    switch (sortBy) {
      case 'xp': return b.totalXp - a.totalXp;
      case 'streak': return b.totalStreak - a.totalStreak;
      case 'studyTime': return b.studyTime - a.studyTime;
      default: return b.totalXp - a.totalXp;
    }
  });

  // Add rank to sorted data
  const rankedData = sortedData.map((user, index) => ({ ...user, rank: index + 1 }));

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <motion.div
        className="relative h-48 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 overflow-hidden"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <div className="absolute inset-0 bg-black/20" />
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-32 h-32 bg-white/20 rounded-full blur-xl animate-pulse" />
          <div className="absolute bottom-10 right-10 w-24 h-24 bg-white/20 rounded-full blur-xl animate-pulse delay-1000" />
        </div>
        <div className="absolute bottom-6 left-6 text-white">
          <motion.div
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.3 }}
          >
            <h1 className="text-3xl font-bold drop-shadow-lg flex items-center gap-3">
              <Trophy className="w-8 h-8" />
              Leaderboard
            </h1>
            <p className="text-white/80 drop-shadow mt-1">
              Compete with fellow language learners and climb the ranks!
            </p>
          </motion.div>
        </div>
      </motion.div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Filters */}
        <motion.div
          className="flex flex-wrap gap-4 mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.3 }}
        >
          <Select value={timeframe} onValueChange={(value: any) => setTimeframe(value)}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="global">All Time</SelectItem>
              <SelectItem value="monthly">This Month</SelectItem>
              <SelectItem value="weekly">This Week</SelectItem>
            </SelectContent>
          </Select>

          <Select value={language} onValueChange={setLanguage}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="All Languages" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Languages</SelectItem>
              <SelectItem value="spanish">Spanish</SelectItem>
              <SelectItem value="french">French</SelectItem>
              <SelectItem value="german">German</SelectItem>
              <SelectItem value="italian">Italian</SelectItem>
              <SelectItem value="portuguese">Portuguese</SelectItem>
            </SelectContent>
          </Select>

          <Select value={sortBy} onValueChange={(value: any) => setSortBy(value)}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="xp">Total XP</SelectItem>
              <SelectItem value="streak">Current Streak</SelectItem>
              <SelectItem value="studyTime">Study Time</SelectItem>
            </SelectContent>
          </Select>
        </motion.div>

        {/* Top 3 Podium */}
        {rankedData.length >= 3 && (
          <TopThreePodium users={rankedData} />
        )}

        {/* Leaderboard List */}
        <motion.div
          className="space-y-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.3 }}
        >
          {rankedData.slice(3).map((user, index) => (
            <UserCard
              key={user.id}
              user={user}
              index={index}
              isCurrentUser={user.displayName === 'Current User'} // Replace with actual current user check
            />
          ))}
        </motion.div>

        {/* Stats Summary */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.3 }}
        >
          <Card>
            <CardContent className="p-6 text-center">
              <Users className="w-8 h-8 mx-auto mb-2 text-blue-500" />
              <div className="text-2xl font-bold">{rankedData.length}</div>
              <div className="text-sm text-muted-foreground">Total Learners</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <TrendingUp className="w-8 h-8 mx-auto mb-2 text-green-500" />
              <div className="text-2xl font-bold">
                {rankedData.reduce((sum, user) => sum + user.totalXp, 0).toLocaleString()}
              </div>
              <div className="text-sm text-muted-foreground">Total XP Earned</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <Zap className="w-8 h-8 mx-auto mb-2 text-yellow-500" />
              <div className="text-2xl font-bold">
                {Math.max(...rankedData.map(user => user.totalStreak), 0)}
              </div>
              <div className="text-sm text-muted-foreground">Longest Streak</div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
});

const LeaderboardPage = () => {
  return (
    <Suspense fallback={<LoadingState />}>
      <LeaderboardContent />
    </Suspense>
  );
};

export default LeaderboardPage;