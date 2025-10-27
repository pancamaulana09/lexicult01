// app/profile/page.tsx
"use client";

import { Suspense, useState, useEffect, memo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { notFound } from "next/navigation";
import useSWR from "swr";
import dynamic from "next/dynamic";
import {
  Calendar,
  MapPin,
  MessageCircle,
  Heart,
  Repeat2,
  Share,
  Award,
  Flame,
  Star,
  Users,
  BookOpen,
  GitCommit,
  TrendingUp,
  Target,
  Trophy,
  Activity,
  Mail,
  Link,
  Settings,
  MoreHorizontal
} from "lucide-react";

// UI Components
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";

// Components
const LoadingState = () => <div className="animate-pulse bg-muted rounded-lg h-96">Loading...</div>;
const ErrorState = ({ message }: { message: string }) => <div className="text-destructive p-4">{message}</div>;

// Types
import { UserProfile } from "@/types/user";

// Local types for better type safety
interface ActivityItem {
  id: string;
  type: 'grammar' | 'quiz';
  title: string;
  language?: string;
  completedAt: string;
  score: number;
  xpEarned: number;
}

interface ContributionDay {
  date: string;
  count: number;
  level: number;
}

interface Language {
  id: string;
  name: string;
  level: string;
  xp: number;
  streak: number;
  dailyGoal: number;
}

interface GrammarProgress {
  id: string;
  topicTitle: string;
  language: string;
  level: string;
  completed: boolean;
  score: number;
  xpEarned: number;
  completedAt: string;
}

interface QuizProgress {
  id: string;
  quizTitle: string;
  topicTitle?: string;
  completed: boolean;
  score: number;
  xpEarned: number;
  completedAt: string;
}

interface Notification {
  id: string;
  title: string;
  description: string;
  type: string;
  timestamp: string;
  read: boolean;
}

// Dynamic imports for performance - temporarily disabled to fix build
const ActivityDetailModal = () => <div className="animate-pulse bg-muted rounded-lg h-96">Activity Detail Modal</div>;
const LanguagesList = () => <div className="animate-pulse bg-muted rounded-lg h-48">Languages List</div>;
const ActivityFeed = () => <div className="animate-pulse bg-muted rounded-lg h-64">Activity Feed</div>;
const NotificationsPanel = () => <div className="animate-pulse bg-muted rounded-lg h-32">Notifications Panel</div>;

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

// Avatar image URL helper
const getAvatarUrl = (imageUrl?: string, username?: string) => {
  if (imageUrl && imageUrl.startsWith('http')) {
    return imageUrl;
  }
  // Return a placeholder or default avatar
  return `https://api.dicebear.com/7.x/avataaars/svg?seed=${username || 'user'}`;
};

// Contribution Graph Component
const ContributionGraph = memo(function ContributionGraph({ username }: { username: string }) {
  // Generate mock contribution data for the last 365 days
  const generateContributions = (): ContributionDay[] => {
    const contributions: ContributionDay[] = [];
    const today = new Date();

    for (let i = 364; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);

      // Generate realistic contribution pattern
      const dayOfWeek = date.getDay();
      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
      const baseActivity = isWeekend ? 0.3 : 0.7;

      // Add some randomness and weekly patterns
      const activity = Math.random() * baseActivity;
      const level = activity > 0.8 ? 4 : activity > 0.6 ? 3 : activity > 0.4 ? 2 : activity > 0.2 ? 1 : 0;

      contributions.push({
        date: date.toISOString().split('T')[0],
        count: level,
        level
      });
    }

    return contributions;
  };

  const contributions = generateContributions();
  const weeks: ContributionDay[][] = [];
  let currentWeek: ContributionDay[] = [];

  contributions.forEach((day, index) => {
    currentWeek.push(day);
    if (currentWeek.length === 7 || index === contributions.length - 1) {
      weeks.push([...currentWeek]);
      currentWeek = [];
    }
  });

  const getContributionColor = (level: number): string => {
    switch (level) {
      case 0: return "bg-gray-100 dark:bg-gray-800";
      case 1: return "bg-green-200 dark:bg-green-900";
      case 2: return "bg-green-300 dark:bg-green-800";
      case 3: return "bg-green-400 dark:bg-green-700";
      case 4: return "bg-green-500 dark:bg-green-600";
      default: return "bg-gray-100 dark:bg-gray-800";
    }
  };

  const totalContributions = contributions.reduce((sum, day) => sum + day.count, 0);
  const currentStreak = (() => {
    let streak = 0;
    for (let i = contributions.length - 1; i >= 0; i--) {
      if (contributions[i].count > 0) {
        streak++;
      } else {
        break;
      }
    }
    return streak;
  })();

  return (
    <Card className="hover:shadow-lg transition-shadow duration-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <GitCommit className="w-5 h-5" />
          Learning Activity
        </CardTitle>
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <span>{totalContributions} contributions in the last year</span>
          <span className="flex items-center gap-1">
            <Flame className="w-4 h-4 text-orange-500" />
            {currentStreak} day streak
          </span>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Contribution Grid */}
          <div className="flex gap-1 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600">
            {weeks.map((week, weekIndex) => (
              <div key={weekIndex} className="flex flex-col gap-1">
                {week.map((day, dayIndex) => (
                  <div
                    key={`${weekIndex}-${dayIndex}`}
                    className={`w-3 h-3 rounded-sm ${getContributionColor(day.level)} hover:ring-2 hover:ring-blue-400 transition-all cursor-pointer`}
                    title={`${day.count} contributions on ${day.date}`}
                  />
                ))}
              </div>
            ))}
          </div>

          {/* Legend */}
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Less</span>
            <div className="flex gap-1">
              {[0, 1, 2, 3, 4].map(level => (
                <div
                  key={level}
                  className={`w-3 h-3 rounded-sm ${getContributionColor(level)}`}
                />
              ))}
            </div>
            <span>More</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
});

// Stats Cards Component
const StatsCards = memo(function StatsCards({ user, followStats }: { user: any; followStats: any }) {
  const stats = [
    {
      label: "Current Streak",
      value: user.totalStreak,
      icon: Flame,
      color: "text-orange-500",
      bgColor: "bg-orange-50 dark:bg-orange-950"
    },
    {
      label: "Total XP",
      value: user.totalXp.toLocaleString(),
      icon: Star,
      color: "text-yellow-500",
      bgColor: "bg-yellow-50 dark:bg-yellow-950"
    },
    {
      label: "Study Time",
      value: `${Math.floor(user.studyTime / 60)}h`,
      icon: BookOpen,
      color: "text-blue-500",
      bgColor: "bg-blue-50 dark:bg-blue-950"
    },
    {
      label: "Followers",
      value: followStats.followers,
      icon: Users,
      color: "text-purple-500",
      bgColor: "bg-purple-50 dark:bg-purple-950"
    }
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {stats.map((stat, index) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1, duration: 0.3 }}
          whileHover={{ scale: 1.02 }}
          className="group"
        >
          <Card className="hover:shadow-lg transition-all duration-200 border-0 bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${stat.bgColor} group-hover:scale-110 transition-transform duration-200`}>
                  <stat.icon className={`w-5 h-5 ${stat.color}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stat.value}</p>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
});

// Achievements Component
const Achievements = memo(function Achievements({ user }: { user: any }) {
  const achievements = [
    { id: 1, title: "First Steps", description: "Complete your first lesson", icon: Target, unlocked: true },
    { id: 2, title: "Streak Master", description: "Maintain a 7-day streak", icon: Flame, unlocked: user.totalStreak >= 7 },
    { id: 3, title: "Knowledge Seeker", description: "Earn 1000 XP", icon: Star, unlocked: user.totalXp >= 1000 },
    { id: 4, title: "Social Butterfly", description: "Make 10 friends", icon: Users, unlocked: false },
    { id: 5, title: "Grammar Guru", description: "Complete 50 grammar topics", icon: BookOpen, unlocked: false },
    { id: 6, title: "Quiz Champion", description: "Score 100% on 10 quizzes", icon: Trophy, unlocked: false }
  ];

  return (
    <Card className="hover:shadow-lg transition-shadow duration-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Award className="w-5 h-5" />
          Achievements
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {achievements.map((achievement, index) => (
            <motion.div
              key={achievement.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1, duration: 0.3 }}
              whileHover={{ scale: 1.02 }}
              className={`p-4 rounded-lg border transition-all duration-200 cursor-pointer ${
                achievement.unlocked
                  ? "bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-950 dark:to-orange-950 border-yellow-200 dark:border-yellow-800 shadow-md"
                  : "bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 opacity-60 hover:opacity-80"
              }`}
            >
              <div className="flex items-center gap-3">
                <motion.div
                  className={`p-2 rounded-lg ${
                    achievement.unlocked
                      ? "bg-yellow-100 dark:bg-yellow-900"
                      : "bg-gray-200 dark:bg-gray-700"
                  }`}
                  whileHover={{ rotate: achievement.unlocked ? 360 : 0 }}
                  transition={{ duration: 0.5 }}
                >
                  <achievement.icon className={`w-5 h-5 ${
                    achievement.unlocked
                      ? "text-yellow-600 dark:text-yellow-400"
                      : "text-gray-400 dark:text-gray-500"
                  }`} />
                </motion.div>
                <div className="flex-1">
                  <h4 className="font-semibold text-sm">{achievement.title}</h4>
                  <p className="text-xs text-muted-foreground">{achievement.description}</p>
                </div>
                <AnimatePresence>
                  {achievement.unlocked && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      transition={{ type: "spring", stiffness: 500, damping: 30 }}
                    >
                      <Badge variant="secondary" className="text-xs bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">
                        Unlocked
                      </Badge>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
});

// Recent Posts Component (Mock)
const RecentPosts = memo(function RecentPosts({ username }: { username: string }) {
  const mockPosts = [
    {
      id: 1,
      content: "Just finished an amazing German lesson about modal verbs! The examples really helped me understand the differences between können and dürfen. #LearnGerman #LanguageLearning",
      createdAt: "2024-01-15T10:30:00Z",
      likes: 12,
      comments: 3,
      shares: 2
    },
    {
      id: 2,
      content: "Practiced pronunciation for 30 minutes today. My 'r' sound is getting much better! Thanks to the AI coach for the helpful feedback. 🎯",
      createdAt: "2024-01-14T15:45:00Z",
      likes: 8,
      comments: 1,
      shares: 0
    },
    {
      id: 3,
      content: "Completed my daily streak! 15 days in a row of German practice. The gamification really keeps me motivated. 🔥",
      createdAt: "2024-01-13T09:20:00Z",
      likes: 15,
      comments: 5,
      shares: 1
    }
  ];

  return (
    <Card className="hover:shadow-lg transition-shadow duration-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageCircle className="w-5 h-5" />
          Recent Posts
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {mockPosts.map((post, index) => (
            <motion.div
              key={post.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1, duration: 0.3 }}
              className="border-b border-border pb-4 last:border-b-0 last:pb-0 hover:bg-gray-50 dark:hover:bg-gray-800/50 rounded-lg p-3 -m-3 transition-colors"
            >
              <div className="flex gap-3">
                <Avatar className="w-10 h-10 border-2 border-gray-200 dark:border-gray-700">
                  <AvatarImage src={getAvatarUrl(undefined, username)} />
                  <AvatarFallback className="bg-gradient-to-br from-blue-400 to-purple-500 text-white">
                    {username.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="font-semibold text-sm hover:underline cursor-pointer">@{username}</span>
                    <span className="text-xs text-muted-foreground">
                      {new Date(post.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-sm mb-3 leading-relaxed">{post.content}</p>
                  <div className="flex items-center gap-6 text-xs text-muted-foreground">
                    <motion.button
                      className="flex items-center gap-1 hover:text-red-500 transition-colors"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Heart className="w-4 h-4" />
                      {post.likes}
                    </motion.button>
                    <motion.button
                      className="flex items-center gap-1 hover:text-blue-500 transition-colors"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <MessageCircle className="w-4 h-4" />
                      {post.comments}
                    </motion.button>
                    <motion.button
                      className="flex items-center gap-1 hover:text-green-500 transition-colors"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Repeat2 className="w-4 h-4" />
                      {post.shares}
                    </motion.button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
});

// Main profile page component with Twitter-inspired layout
const UserProfilePageContent = memo(function UserProfilePageContent({ username }: { username: string }) {
  const { data, error, isLoading } = useSWR(`/api/user/${username}`, fetcher, {
    revalidateOnFocus: false,
    revalidateOnReconnect: true,
    dedupingInterval: 5000, // 5 seconds
    errorRetryCount: 3,
    errorRetryInterval: 1000,
  });
  const [openModal, setOpenModal] = useState<{ type: 'grammar' | 'quiz'; data: any } | null>(null);

  // Enhanced error handling and loading states
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <LoadingState />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <ErrorState message={error.message || "Failed to load profile"} />
      </div>
    );
  }

  if (!data?.user) {
    return notFound();
  }

  const { user, languages = [], grammarProgress = [], quizProgress = [], notifications = [], followStats = { followers: 0, following: 0 } } = data;

  return (
    <div className="min-h-screen bg-background">
      {/* Twitter-style Header/Banner */}
      <motion.div
        className="relative h-48 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 overflow-hidden"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <div className="absolute inset-0 bg-black/20" />
        {/* Animated background pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-32 h-32 bg-white/20 rounded-full blur-xl animate-pulse" />
          <div className="absolute bottom-10 right-10 w-24 h-24 bg-white/20 rounded-full blur-xl animate-pulse delay-1000" />
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-40 h-40 bg-white/20 rounded-full blur-xl animate-pulse delay-500" />
        </div>
        <div className="absolute bottom-4 left-4 flex items-end gap-4">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.3 }}
          >
            <Avatar className="w-24 h-24 border-4 border-white shadow-lg">
              <AvatarImage src={getAvatarUrl(user.imageUrl, user.displayName)} alt={user.displayName} />
              <AvatarFallback className="text-2xl bg-gradient-to-br from-blue-400 to-purple-500 text-white">
                {user.displayName.charAt(0)}
              </AvatarFallback>
            </Avatar>
          </motion.div>
          <motion.div
            className="text-white mb-2"
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.3 }}
          >
            <h1 className="text-2xl font-bold drop-shadow-lg">{user.displayName}</h1>
            <p className="text-white/80 drop-shadow">@{user.displayName}</p>
          </motion.div>
        </div>
      </motion.div>

      {/* Main Content - Twitter-style 3-column layout */}
      <div className="max-w-7xl mx-auto px-4 -mt-16 relative z-10">
        <Card className="bg-card/80 backdrop-blur-sm border-0 shadow-xl">
          <CardContent className="p-0">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between p-6">
              <div className="flex flex-col md:flex-row items-start md:items-end gap-4">
                <Avatar className="w-32 h-32 border-4 border-background">
                  <AvatarImage src={user?.imageUrl} alt={user?.displayName} />
                  <AvatarFallback className="text-2xl">{user?.displayName.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="mt-4 md:mt-0">
                  <div className="flex flex-col md:flex-row md:items-center gap-2">
                    <h1 className="text-2xl font-bold text-foreground">{user?.displayName}</h1>
                    <Badge variant="secondary" className="text-foreground">
                      @{user?.displayName}
                    </Badge>
                  </div>
                  <p className="text-muted-foreground mt-1">{user?.bio}</p>
                  <div className="flex flex-wrap gap-2 mt-3">
                    {user?.location && (
                      <div className="flex items-center text-sm text-muted-foreground">
                        <MapPin className="w-4 h-4 mr-1" />
                        {user.location}
                      </div>
                    )}
                    {user?.website && (
                      <div className="flex items-center text-sm text-muted-foreground">
                        <Link className="w-4 h-4 mr-1" />
                        <a href={user?.website} className="text-primary hover:underline">
                          {user.website}
                        </a>
                      </div>
                    )}
                    <div className="flex items-center text-sm text-muted-foreground">
                      <Mail className="w-4 h-4 mr-1" />
                      {user?.email}
                    </div>
                    <div className="flex items-center text-sm text-muted-foreground">
                      <Calendar className="w-4 h-4 mr-1" />
                      Joined {new Date().toLocaleDateString()}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mt-4 md:mt-0">
                <Button variant="outline" size="sm">
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Message
                </Button>
                <Button 
                  variant={user?.isFollowing ? "secondary" : "default"} 
                  size="sm"
                >
                  {user?.isFollowing ? "Unfollow" : "Follow"}
                </Button>
                {user?.isCurrentUser && (
                  <Button variant="outline" size="sm">
                    <Settings className="w-4 h-4 mr-2" />
                    Edit Profile
                  </Button>
                )}
              </div>
            </div>

            {/* Stats */}
            <div className="border-t border-border px-6 py-4">
              <div className="flex gap-6">
                <div className="text-center">
                  <p className="text-2xl font-bold text-foreground">{user?.posts}</p>
                  <p className="text-sm text-muted-foreground">Posts</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-foreground">{followStats?.followers}</p>
                  <p className="text-sm text-muted-foreground">Followers</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-foreground">{followStats?.following}</p>
                  <p className="text-sm text-muted-foreground">Following</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content - GitHub-style layout */}
      <div className="container mx-auto px-4 mt-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Achievements and Contribution */}
          <div className="lg:col-span-1 space-y-6">
            {/* Contribution Graph */}
            <ContributionGraph username={username} />

            {/* Achievements */}
            <Achievements user={user} />
          </div>

          {/* Right Column - Posts and Activity */}
          <div className="lg:col-span-2">
            <Tabs defaultValue="posts" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="posts">Posts</TabsTrigger>
                <TabsTrigger value="activity">Activity</TabsTrigger>
                <TabsTrigger value="languages">Languages</TabsTrigger>
              </TabsList>
              <TabsContent value="posts" className="mt-4">
                <RecentPosts username={username} />
              </TabsContent>
              <TabsContent value="activity" className="mt-4">
                <ActivityFeed />
              </TabsContent>
              <TabsContent value="languages" className="mt-4">
                <LanguagesList />
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>

      {/* Activity Detail Modal - temporarily disabled */}
      {/* <AnimatePresence>
        {openModal && (
          <Suspense fallback={
            <motion.div
              className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="animate-pulse bg-white dark:bg-gray-800 rounded-lg p-8">
                Loading...
              </div>
            </motion.div>
          }>
            <ActivityDetailModal
              open={!!openModal}
              type={openModal.type}
              data={openModal.data}
              onClose={() => setOpenModal(null)}
            />
          </Suspense>
        )}
      </AnimatePresence> */}
    </div>
  );
});

// Main page component - handles async params resolution
export default async function UserProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const resolvedParams = await params;

  // Render the actual page content with the resolved username
  return <UserProfilePageContent username={resolvedParams.username} />;
}