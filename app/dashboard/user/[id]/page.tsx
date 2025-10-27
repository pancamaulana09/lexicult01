// app/dashboard/user/[id]/page.tsx
"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAuth } from "@clerk/nextjs";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import {
  Calendar,
  MapPin,
  Link,
  Mail,
  Users,
  MessageCircle,
  Star,
  GitCommit,
  CalendarDays,
  Eye,
  GitBranch,
  BookOpen,
  Trophy,
  Award,
  Activity,
  Settings,
  MoreHorizontal,
  Heart,
  Share2,
  Bookmark,
  Edit3,
  Plus,
  Search,
  Filter,
  Grid,
  List,
  Loader2,
  UserPlus,
  UserMinus,
  CheckCircle,
  Clock,
  Target,
  TrendingUp,
  Zap,
  Flame,
  Crown,
  ChevronRight,
  BarChart3,
  Languages,
  Medal,
  History
} from "lucide-react";

// Types
interface User {
  id: string;
  name: string;
  username: string;
  email: string;
  bio: string;
  location: string;
  website: string;
  joinedDate: string;
  avatar: string;
  coverImage: string;
  followers: number;
  following: number;
  posts: number;
  isFollowing: boolean;
  isCurrentUser: boolean;
  totalXp?: number;
  totalStreak?: number;
  longestStreak?: number;
  languages?: Array<{
    id: number;
    name: string;
    code: string;
    level: string;
    xp: number;
    streak: number;
    longestStreak: number;
    studyTime: number;
  }>;
  recentPosts?: Array<{
    id: string;
    title: string;
    content: string;
    date: string;
    likes: number;
    comments: number;
    views: number;
    tags: string[];
    user?: {
      id: string;
      name: string;
      displayName: string;
      imageUrl: string;
    };
  }>;
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  date: string;
  icon: string;
  color: string;
  type: "learning" | "social" | "achievement";
  rarity?: "common" | "rare" | "epic" | "legendary";
}

interface Activity {
  id: string;
  type: "post" | "follow" | "achievement" | "study" | "language";
  title: string;
  description: string;
  date: string;
  icon: string;
  color: string;
}

interface ContributionDay {
  date: string;
  count: number;
}

interface ContributionWeek {
  week: string;
  days: ContributionDay[];
}

interface Post {
  id: string;
  content: string;
  tags: string[];
  createdAt: string;
  likes: number;
  comments: number;
  user: {
    id: string;
    name: string;
    displayName: string;
    imageUrl: string;
  };
  _count: {
    likes: number;
    comments: number;
  };
}

// Generate achievements based on user data
const generateAchievements = (user: User): Achievement[] => {
  const achievements: Achievement[] = [];

  // Learning achievements
  if (user.languages && user.languages.length > 0) {
    achievements.push({
      id: "lang-start",
      title: "Language Learner",
      description: `Started learning ${user.languages.length} language${user.languages.length > 1 ? 's' : ''}`,
      date: user.joinedDate,
      icon: "🌍",
      color: "bg-blue-500",
      type: "learning",
      rarity: "common"
    });
  }

  // Social achievements
  if (user.followers >= 10) {
    achievements.push({
      id: "social-1",
      title: "Community Builder",
      description: "Gained 10 followers",
      date: user.joinedDate,
      icon: "👥",
      color: "bg-green-500",
      type: "social",
      rarity: "common"
    });
  }

  if (user.followers >= 50) {
    achievements.push({
      id: "social-2",
      title: "Influencer",
      description: "Gained 50 followers",
      date: user.joinedDate,
      icon: "⭐",
      color: "bg-yellow-500",
      type: "social",
      rarity: "rare"
    });
  }

  if (user.posts >= 5) {
    achievements.push({
      id: "content-1",
      title: "Content Creator",
      description: "Published 5 posts",
      date: user.joinedDate,
      icon: "✍️",
      color: "bg-purple-500",
      type: "achievement",
      rarity: "common"
    });
  }

  if (user.posts >= 25) {
    achievements.push({
      id: "content-2",
      title: "Prolific Writer",
      description: "Published 25 posts",
      date: user.joinedDate,
      icon: "📚",
      color: "bg-indigo-500",
      type: "achievement",
      rarity: "rare"
    });
  }

  // XP achievements
  if (user.totalXp && user.totalXp >= 1000) {
    achievements.push({
      id: "xp-1",
      title: "Knowledge Seeker",
      description: "Earned 1000 XP",
      date: user.joinedDate,
      icon: "🎯",
      color: "bg-emerald-500",
      type: "achievement",
      rarity: "common"
    });
  }

  if (user.totalXp && user.totalXp >= 5000) {
    achievements.push({
      id: "xp-2",
      title: "Scholar",
      description: "Earned 5000 XP",
      date: user.joinedDate,
      icon: "🎓",
      color: "bg-cyan-500",
      type: "achievement",
      rarity: "rare"
    });
  }

  // Streak achievements
  if (user.longestStreak && user.longestStreak >= 7) {
    achievements.push({
      id: "streak-1",
      title: "Consistent Learner",
      description: "Maintained a 7-day streak",
      date: user.joinedDate,
      icon: "🔥",
      color: "bg-orange-500",
      type: "achievement",
      rarity: "common"
    });
  }

  if (user.longestStreak && user.longestStreak >= 30) {
    achievements.push({
      id: "streak-2",
      title: "Dedication Master",
      description: "Maintained a 30-day streak",
      date: user.joinedDate,
      icon: "👑",
      color: "bg-amber-500",
      type: "achievement",
      rarity: "epic"
    });
  }

  // Language mastery achievements
  if (user.languages?.some(lang => lang.xp >= 1000)) {
    achievements.push({
      id: "dedication-1",
      title: "Dedicated Learner",
      description: "Earned 1000 XP in a language",
      date: user.joinedDate,
      icon: "💎",
      color: "bg-pink-500",
      type: "achievement",
      rarity: "rare"
    });
  }

  if (user.languages?.some(lang => lang.level === "C1" || lang.level === "C2")) {
    achievements.push({
      id: "mastery-1",
      title: "Language Master",
      description: "Reached advanced proficiency in a language",
      date: user.joinedDate,
      icon: "🏆",
      color: "bg-gradient-to-r from-yellow-400 to-orange-500",
      type: "achievement",
      rarity: "legendary"
    });
  }

  return achievements.sort((a, b) => {
    const rarityOrder = { legendary: 4, epic: 3, rare: 2, common: 1 };
    return rarityOrder[b.rarity || "common"] - rarityOrder[a.rarity || "common"];
  });
};

// Generate activity feed
const generateActivityFeed = (user: User): Activity[] => {
  const activities: Activity[] = [];

  // Add recent posts as activities
  if (user.recentPosts) {
    user.recentPosts.slice(0, 3).forEach(post => {
      activities.push({
        id: `post-${post.id}`,
        type: "post",
        title: "Published a post",
        description: post.title,
        date: post.date,
        icon: "📝",
        color: "bg-blue-500"
      });
    });
  }

  // Add language learning activities
  if (user.languages) {
    user.languages.forEach(lang => {
      activities.push({
        id: `lang-${lang.id}`,
        type: "language",
        title: `Learning ${lang.name}`,
        description: `${lang.level} level • ${lang.xp} XP earned`,
        date: user.joinedDate,
        icon: "🎯",
        color: "bg-green-500"
      });
    });
  }

  // Sort by date (most recent first)
  return activities.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
};

// Generate contribution data
const generateContributionData = (): ContributionWeek[] => {
  const weeks: ContributionWeek[] = [];
  const today = new Date();
  
  for (let i = 0; i < 52; i++) {
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - (i * 7 + 6));
    
    const days: ContributionDay[] = [];
    for (let j = 0; j < 7; j++) {
      const date = new Date(weekStart);
      date.setDate(weekStart.getDate() + j);
      
      // Random contribution count (0-10)
      const count = Math.floor(Math.random() * 11);
      
      days.push({
        date: date.toISOString().split('T')[0],
        count
      });
    }
    
    weeks.push({
      week: weekStart.toISOString().split('T')[0],
      days
    });
  }
  
  return weeks.reverse();
};

export default function UserProfilePage() {
  const params = useParams();
  const { userId: clerkId } = useAuth();
  const username = params.id as string;

  const [user, setUser] = useState<User | null>(null);

  // SEO metadata - computed after user state is available
  const pageTitle = useMemo(() =>
    user ? `${user.name} (@${user.username}) - Language Learning Profile` : 'User Profile - LexiCult',
    [user]
  );

  const pageDescription = useMemo(() =>
    user ? `${user.bio || `${user.name} is learning ${user.languages?.length || 0} languages on LexiCult. ${user.posts} posts, ${user.followers} followers.`}` : 'View language learning profiles on LexiCult',
    [user]
  );

  // Update page metadata
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.title = pageTitle;

      // Update meta description
      const metaDescription = document.querySelector('meta[name="description"]');
      if (metaDescription) {
        metaDescription.setAttribute('content', pageDescription);
      }

      // Update Open Graph tags
      const ogTitle = document.querySelector('meta[property="og:title"]');
      if (ogTitle) {
        ogTitle.setAttribute('content', pageTitle);
      }

      const ogDescription = document.querySelector('meta[property="og:description"]');
      if (ogDescription) {
        ogDescription.setAttribute('content', pageDescription);
      }

      const ogImage = document.querySelector('meta[property="og:image"]');
      if (ogImage && user?.avatar) {
        ogImage.setAttribute('content', user.avatar);
      }
    }
  }, [pageTitle, pageDescription, user]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [contributions] = useState<ContributionWeek[]>(generateContributionData());
  const [activeTab, setActiveTab] = useState("posts");
  const [isFollowing, setIsFollowing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isFollowLoading, setIsFollowLoading] = useState(false);
  const [posts, setPosts] = useState<Post[]>([]);
  const [postsLoading, setPostsLoading] = useState(false);
  const [postsError, setPostsError] = useState<string | null>(null);
  const [hasNextPage, setHasNextPage] = useState(true);
  const [nextCursor, setNextCursor] = useState<string | null>(null);

  // Performance optimizations with memoization
  const memoizedAchievements = useMemo(() => achievements, [achievements]);
  const memoizedActivities = useMemo(() => activities, [activities]);

  useEffect(() => {
    if (username) {
      fetchUserData();
    }
  }, [username]);

  const fetchUserData = async () => {
    try {
      // Use the username as-is since Next.js already decodes URL parameters
      const response = await fetch(`/api/user/${username}`);
      if (response.ok) {
        const userData = await response.json();
        setUser(userData);
        setAchievements(generateAchievements(userData));
        setActivities(generateActivityFeed(userData));
        setIsFollowing(userData.isFollowing);
      } else {
        // Only log error for non-404 responses (404 is expected for non-existent users)
        if (response.status !== 404) {
          console.error('Failed to fetch user data:', response.status, response.statusText);
        }
        setUser(null); // Set user to null to show not found state
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
      setUser(null); // Set user to null to show not found state
    } finally {
      setIsLoading(false);
    }
  };

  const fetchPosts = useCallback(async (cursor?: string) => {
    if (!hasNextPage && cursor) return;

    setPostsLoading(true);
    setPostsError(null);

    try {
      const url = cursor
        ? `/api/user/posts?cursor=${cursor}&limit=10`
        : `/api/user/posts?limit=10`;
      const response = await fetch(url);

      if (response.ok) {
        const data = await response.json();
        setPosts(prev => cursor ? [...prev, ...data.posts] : data.posts);
        setHasNextPage(data.hasNextPage);
        setNextCursor(data.nextCursor);
      } else {
        setPostsError('Failed to load posts');
      }
    } catch (error) {
      console.error('Error fetching posts:', error);
      setPostsError('Failed to load posts');
    } finally {
      setPostsLoading(false);
    }
  }, [hasNextPage]);

  const loadMorePosts = useCallback(() => {
    if (nextCursor && !postsLoading) {
      fetchPosts(nextCursor);
    }
  }, [nextCursor, postsLoading, fetchPosts]);

  useEffect(() => {
    if (activeTab === "posts" && posts.length === 0) {
      fetchPosts();
    }
  }, [activeTab, posts.length, fetchPosts]);

  const handleFollowToggle = async () => {
    if (!user || isFollowLoading) return;

    const previousState = isFollowing;
    const previousFollowers = user.followers;

    // Optimistic update
    setIsFollowing(!isFollowing);
    setUser(prev => prev ? {
      ...prev,
      followers: isFollowing ? prev.followers - 1 : prev.followers + 1
    } : null);

    setIsFollowLoading(true);
    try {
      const method = previousState ? 'DELETE' : 'POST';
      const response = await fetch(`/api/user/${username}/follow`, {
        method,
      });

      if (!response.ok) {
        // Revert optimistic update on failure
        setIsFollowing(previousState);
        setUser(prev => prev ? {
          ...prev,
          followers: previousFollowers
        } : null);
        console.error('Failed to toggle follow');
      }
    } catch (error) {
      // Revert optimistic update on error
      setIsFollowing(previousState);
      setUser(prev => prev ? {
        ...prev,
        followers: previousFollowers
      } : null);
      console.error('Error toggling follow:', error);
    } finally {
      setIsFollowLoading(false);
    }
  };


  // Memoized values for performance
  const totalXP = useMemo(() =>
    user?.languages?.reduce((sum, lang) => sum + lang.xp, 0) || 0,
    [user?.languages]
  );

  const totalStudyTime = useMemo(() =>
    user?.languages?.reduce((sum, lang) => sum + lang.studyTime, 0) || 0,
    [user?.languages]
  );

  const getContributionLevel = (count: number) => {
    if (count === 0) return "bg-gray-200 dark:bg-gray-700";
    if (count < 3) return "bg-blue-300 dark:bg-blue-800";
    if (count < 6) return "bg-blue-500 dark:bg-blue-700";
    if (count < 9) return "bg-blue-600 dark:bg-blue-600";
    return "bg-blue-700 dark:bg-blue-500";
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        {/* Loading skeleton for cover */}
        <div className="h-64 md:h-80 bg-gradient-to-br from-muted/50 to-muted/30 animate-pulse"></div>

        {/* Loading skeleton for profile header */}
        <div className="container mx-auto px-4 -mt-20 relative z-10">
          <Card className="bg-card/80 backdrop-blur-sm border-0 shadow-xl">
            <CardContent className="p-6 md:p-8">
              <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
                <div className="flex flex-col sm:flex-row items-start gap-6">
                  <div className="w-28 h-28 md:w-32 md:h-32 rounded-full bg-muted animate-pulse"></div>
                  <div className="flex-1 space-y-4">
                    <div className="space-y-2">
                      <div className="h-8 bg-muted rounded animate-pulse w-48"></div>
                      <div className="h-4 bg-muted rounded animate-pulse w-32"></div>
                    </div>
                    <div className="space-y-2">
                      <div className="h-4 bg-muted rounded animate-pulse w-full max-w-md"></div>
                      <div className="h-4 bg-muted rounded animate-pulse w-3/4"></div>
                    </div>
                    <div className="flex gap-4">
                      <div className="h-4 bg-muted rounded animate-pulse w-20"></div>
                      <div className="h-4 bg-muted rounded animate-pulse w-24"></div>
                      <div className="h-4 bg-muted rounded animate-pulse w-16"></div>
                    </div>
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="h-10 bg-muted rounded animate-pulse w-24"></div>
                  <div className="h-10 bg-muted rounded animate-pulse w-20"></div>
                </div>
              </div>
              <div className="border-t border-border/50 pt-6 mt-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="text-center space-y-2">
                      <div className="h-8 bg-muted rounded animate-pulse mx-auto w-16"></div>
                      <div className="h-4 bg-muted rounded animate-pulse mx-auto w-12"></div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Loading skeleton for content */}
        <div className="container mx-auto px-4 mt-8">
          <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
            <div className="xl:col-span-1 space-y-6">
              {[...Array(3)].map((_, i) => (
                <Card key={i} className="bg-card/50">
                  <CardContent className="p-6">
                    <div className="space-y-4">
                      <div className="h-6 bg-muted rounded animate-pulse"></div>
                      <div className="space-y-3">
                        {[...Array(3)].map((_, j) => (
                          <div key={j} className="flex gap-3">
                            <div className="w-10 h-10 bg-muted rounded-full animate-pulse"></div>
                            <div className="flex-1 space-y-2">
                              <div className="h-4 bg-muted rounded animate-pulse"></div>
                              <div className="h-3 bg-muted rounded animate-pulse w-3/4"></div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            <div className="xl:col-span-3">
              <div className="h-12 bg-muted rounded animate-pulse mb-6"></div>
              <div className="space-y-6">
                {[...Array(2)].map((_, i) => (
                  <Card key={i} className="bg-card/50">
                    <CardContent className="p-6">
                      <div className="space-y-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-muted rounded-full animate-pulse"></div>
                          <div className="space-y-2">
                            <div className="h-4 bg-muted rounded animate-pulse w-24"></div>
                            <div className="h-3 bg-muted rounded animate-pulse w-16"></div>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <div className="h-4 bg-muted rounded animate-pulse"></div>
                          <div className="h-4 bg-muted rounded animate-pulse w-5/6"></div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-24 h-24 bg-muted/50 rounded-full flex items-center justify-center mx-auto mb-6">
            <UserPlus className="w-12 h-12 text-muted-foreground" />
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-2">User not found</h1>
          <p className="text-muted-foreground mb-6">The user you're looking for doesn't exist or may have been removed.</p>
          <Button variant="outline" onClick={() => window.history.back()}>
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Cover Image */}
      <div className="relative h-64 md:h-80 bg-gradient-to-br from-primary/20 via-accent/20 to-secondary/20">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/20 to-background/80"></div>
        {user.coverImage && user.coverImage !== "/placeholder-cover.jpg" && (
          <img
            src={user.coverImage}
            alt="Cover"
            className="w-full h-full object-cover opacity-60"
          />
        )}
        {/* Decorative elements */}
        <div className="absolute top-4 right-4 opacity-20">
          <div className="w-32 h-32 rounded-full bg-primary/10 blur-xl"></div>
        </div>
        <div className="absolute bottom-4 left-4 opacity-20">
          <div className="w-24 h-24 rounded-full bg-accent/10 blur-xl"></div>
        </div>
      </div>

      {/* Profile Header */}
      <div className="container mx-auto px-4 -mt-20 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Card className="bg-card/95 backdrop-blur-md border-0 shadow-2xl ring-1 ring-border/20">
            <CardContent className="p-0">
              <div className="p-6 md:p-8">
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
                  <div className="flex flex-col sm:flex-row items-start gap-6">
                    <motion.div
                      initial={{ scale: 0.8 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.2, duration: 0.3 }}
                    >
                      <Avatar className="w-28 h-28 md:w-32 md:h-32 border-4 border-background shadow-xl ring-4 ring-background/50">
                        <AvatarImage src={user.avatar} alt={user.name} />
                        <AvatarFallback className="text-3xl font-bold bg-gradient-to-br from-primary to-accent text-white">
                          {user.name.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                    </motion.div>

                    <div className="flex-1 min-w-0">
                      <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3, duration: 0.4 }}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-2">
                          <h1 className="text-2xl md:text-3xl font-bold text-foreground truncate">
                            {user.name}
                          </h1>
                          <Badge variant="secondary" className="text-foreground font-medium px-3 py-1 self-start">
                            @{user.username}
                          </Badge>
                        </div>

                        {user.bio && (
                          <p className="text-muted-foreground mb-4 leading-relaxed max-w-2xl">
                            {user.bio}
                          </p>
                        )}

                        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mb-4">
                          {user.location && (
                            <div className="flex items-center gap-1.5">
                              <MapPin className="w-4 h-4" />
                              <span>{user.location}</span>
                            </div>
                          )}
                          {user.website && (
                            <div className="flex items-center gap-1.5">
                              <Link className="w-4 h-4" />
                              <a
                                href={user.website}
                                className="text-primary hover:underline transition-colors"
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                {user.website.replace(/^https?:\/\//, '')}
                              </a>
                            </div>
                          )}
                          <div className="flex items-center gap-1.5">
                            <Mail className="w-4 h-4" />
                            <span>{user.email}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Calendar className="w-4 h-4" />
                            <span>
                              Joined {new Date(user.joinedDate).toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'long'
                              })}
                            </span>
                          </div>
                        </div>

                        {/* XP and Streak Info */}
                        <div className="flex flex-wrap gap-4 mb-4">
                          {user.totalXp && (
                            <div className="flex items-center gap-2 text-sm">
                              <Zap className="w-4 h-4 text-yellow-500" />
                              <span className="font-semibold text-foreground">{user.totalXp.toLocaleString()}</span>
                              <span className="text-muted-foreground">XP</span>
                            </div>
                          )}
                          {user.totalStreak && (
                            <div className="flex items-center gap-2 text-sm">
                              <Flame className="w-4 h-4 text-orange-500" />
                              <span className="font-semibold text-foreground">{user.totalStreak}</span>
                              <span className="text-muted-foreground">day streak</span>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    </div>
                  </div>

                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4, duration: 0.4 }}
                    className="flex flex-wrap gap-3"
                  >
                    {!user.isCurrentUser && (
                      <>
                        <Button variant="outline" size="sm" className="gap-2">
                          <MessageCircle className="w-4 h-4" />
                          Message
                        </Button>
                        <Button
                          variant={isFollowing ? "secondary" : "default"}
                          size="sm"
                          onClick={handleFollowToggle}
                          disabled={isFollowLoading}
                          className="gap-2 min-w-[100px]"
                        >
                          {isFollowLoading ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <>
                              {isFollowing ? <UserMinus className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
                              {isFollowing ? "Unfollow" : "Follow"}
                            </>
                          )}
                        </Button>
                      </>
                    )}
                    {user.isCurrentUser && (
                      <Button variant="outline" size="sm" className="gap-2">
                        <Settings className="w-4 h-4" />
                        Edit Profile
                      </Button>
                    )}
                  </motion.div>
                </div>

                {/* Enhanced Stats */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5, duration: 0.4 }}
                  className="border-t border-border/50 pt-6"
                >
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    <div className="text-center group cursor-pointer">
                      <p className="text-2xl md:text-3xl font-bold text-foreground group-hover:text-primary transition-colors">
                        {user.posts}
                      </p>
                      <p className="text-sm text-muted-foreground font-medium">Posts</p>
                    </div>
                    <div className="text-center group cursor-pointer">
                      <p className="text-2xl md:text-3xl font-bold text-foreground group-hover:text-primary transition-colors">
                        {user.followers}
                      </p>
                      <p className="text-sm text-muted-foreground font-medium">Followers</p>
                    </div>
                    <div className="text-center group cursor-pointer">
                      <p className="text-2xl md:text-3xl font-bold text-foreground group-hover:text-primary transition-colors">
                        {user.following}
                      </p>
                      <p className="text-sm text-muted-foreground font-medium">Following</p>
                    </div>
                    <div className="text-center group cursor-pointer">
                      <p className="text-2xl md:text-3xl font-bold text-foreground group-hover:text-primary transition-colors">
                        {user.languages?.length || 0}
                      </p>
                      <p className="text-sm text-muted-foreground font-medium">Languages</p>
                    </div>
                  </div>
                </motion.div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 mt-8">
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
          {/* Left Sidebar - Languages, Achievements and Activity */}
          <div className="xl:col-span-1 space-y-6">
            {/* Languages Learning */}
            {user.languages && user.languages.length > 0 && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6, duration: 0.4 }}
              >
                <Card className="bg-card/50 backdrop-blur-sm border-border/50">
                  <CardHeader className="pb-4">
                    <CardTitle className="flex items-center justify-between text-lg">
                      <div className="flex items-center gap-2">
                        <Languages className="w-5 h-5 text-primary" />
                        <span>Languages</span>
                      </div>
                      <Badge variant="secondary" className="text-xs">
                        {user.languages.length}
                      </Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {user.languages.map(language => (
                        <motion.div
                          key={language.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.3 }}
                          className="group"
                        >
                          <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center border border-border/50">
                                <span className="text-sm font-bold text-primary">
                                  {language.code.toUpperCase()}
                                </span>
                              </div>
                              <div>
                                <h3 className="font-semibold text-foreground text-sm">{language.name}</h3>
                                <p className="text-xs text-muted-foreground">{language.level}</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-semibold text-foreground">{language.xp.toLocaleString()}</p>
                              <p className="text-xs text-muted-foreground">XP</p>
                            </div>
                          </div>

                          {/* Progress bar */}
                          <div className="mt-2">
                            <Progress
                              value={Math.min((language.xp / 1000) * 100, 100)}
                              className="h-1.5"
                            />
                            <div className="flex justify-between text-xs text-muted-foreground mt-1">
                              <span>Level {language.level}</span>
                              <span>{language.streak} day streak</span>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* Achievements */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.7, duration: 0.4 }}
            >
              <Card className="bg-card/50 backdrop-blur-sm border-border/50">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center justify-between text-lg">
                    <div className="flex items-center gap-2">
                      <Trophy className="w-5 h-5 text-yellow-500" />
                      <span>Achievements</span>
                    </div>
                    <Badge variant="secondary" className="text-xs">
                      {achievements.length}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-80">
                    <div className="space-y-3">
                      {memoizedAchievements.slice(0, 8).map((achievement, index) => (
                        <motion.div
                          key={achievement.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.1, duration: 0.3 }}
                          className="flex items-start gap-3 p-3 rounded-lg bg-muted/20 hover:bg-muted/30 transition-colors group"
                        >
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${achievement.color} shadow-lg`}>
                            <span className="text-white text-lg">{achievement.icon}</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-foreground text-sm truncate">{achievement.title}</h3>
                            <p className="text-xs text-muted-foreground line-clamp-2">{achievement.description}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge
                                variant="outline"
                                className={`text-xs ${
                                  achievement.rarity === 'legendary' ? 'border-yellow-500/50 text-yellow-600' :
                                  achievement.rarity === 'epic' ? 'border-purple-500/50 text-purple-600' :
                                  achievement.rarity === 'rare' ? 'border-blue-500/50 text-blue-600' :
                                  'border-gray-500/50 text-gray-600'
                                }`}
                              >
                                {achievement.rarity}
                              </Badge>
                              <span className="text-xs text-muted-foreground">
                                {new Date(achievement.date).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </motion.div>

            {/* Activity Feed */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.8, duration: 0.4 }}
            >
              <Card className="bg-card/50 backdrop-blur-sm border-border/50">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <History className="w-5 h-5 text-primary" />
                    <span>Recent Activity</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-64">
                    <div className="space-y-4">
                      {memoizedActivities.slice(0, 6).map((activity, index) => (
                        <motion.div
                          key={activity.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.1, duration: 0.3 }}
                          className="flex items-start gap-3"
                        >
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${activity.color} shadow-md`}>
                            <span className="text-white text-sm">{activity.icon}</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-foreground text-sm">{activity.title}</h3>
                            <p className="text-xs text-muted-foreground line-clamp-2">{activity.description}</p>
                            <p className="text-xs text-muted-foreground mt-1">
                              {new Date(activity.date).toLocaleDateString()}
                            </p>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Main Content Area */}
          <div className="xl:col-span-3">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.4 }}
            >
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-4 bg-card/50 backdrop-blur-sm border border-border/50">
                  <TabsTrigger value="posts" className="gap-2">
                    <MessageCircle className="w-4 h-4" />
                    Posts
                  </TabsTrigger>
                  <TabsTrigger value="languages" className="gap-2">
                    <Languages className="w-4 h-4" />
                    Languages
                  </TabsTrigger>
                  <TabsTrigger value="achievements" className="gap-2">
                    <Medal className="w-4 h-4" />
                    Achievements
                  </TabsTrigger>
                  <TabsTrigger value="activity" className="gap-2">
                    <Activity className="w-4 h-4" />
                    Activity
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="posts" className="mt-6">
                  <div className="space-y-6">
                    {posts.length > 0 ? (
                      <>
                        {posts.map((post, index) => (
                          <motion.div
                            key={post.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1, duration: 0.4 }}
                          >
                            <Card className="bg-card/80 backdrop-blur-sm border-border/50 hover:shadow-lg transition-shadow">
                              <CardHeader className="pb-4">
                                <div className="flex items-start justify-between">
                                  <div className="flex items-center gap-3">
                                    <Avatar className="w-10 h-10">
                                      <AvatarImage src={post.user.imageUrl} alt={post.user.name} />
                                      <AvatarFallback>
                                        {post.user.name.charAt(0).toUpperCase()}
                                      </AvatarFallback>
                                    </Avatar>
                                    <div>
                                      <h3 className="font-semibold text-foreground">{post.user.displayName}</h3>
                                      <p className="text-sm text-muted-foreground">
                                        {new Date(post.createdAt).toLocaleDateString('en-US', {
                                          year: 'numeric',
                                          month: 'short',
                                          day: 'numeric'
                                        })}
                                      </p>
                                    </div>
                                  </div>
                                  <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100">
                                    <MoreHorizontal className="w-4 h-4" />
                                  </Button>
                                </div>
                              </CardHeader>
                              <CardContent className="pt-0">
                                <div className="space-y-4">
                                  <p className="text-foreground leading-relaxed">{post.content}</p>

                                  {post.tags && post.tags.length > 0 && (
                                    <div className="flex flex-wrap gap-2">
                                      {post.tags.map(tag => (
                                        <Badge key={tag} variant="secondary" className="text-xs">
                                          #{tag}
                                        </Badge>
                                      ))}
                                    </div>
                                  )}

                                  <div className="flex items-center gap-6 pt-4 border-t border-border/50">
                                    <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-red-500">
                                      <Heart className="w-4 h-4" />
                                      {post._count.likes}
                                    </Button>
                                    <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-blue-500">
                                      <MessageCircle className="w-4 h-4" />
                                      {post._count.comments}
                                    </Button>
                                    <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-green-500">
                                      <Share2 className="w-4 h-4" />
                                      Share
                                    </Button>
                                  </div>
                                </div>
                              </CardContent>
                            </Card>
                          </motion.div>
                        ))}

                        {hasNextPage && (
                          <div className="flex justify-center py-8">
                            <Button
                              variant="outline"
                              onClick={loadMorePosts}
                              disabled={postsLoading}
                              className="gap-2"
                            >
                              {postsLoading ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <ChevronRight className="w-4 h-4" />
                              )}
                              Load More Posts
                            </Button>
                          </div>
                        )}
                      </>
                    ) : postsLoading ? (
                      <div className="space-y-4">
                        {[...Array(3)].map((_, i) => (
                          <Card key={i} className="bg-card/50">
                            <CardContent className="p-6">
                              <div className="animate-pulse space-y-4">
                                <div className="flex items-center gap-3">
                                  <div className="w-10 h-10 bg-muted rounded-full"></div>
                                  <div className="space-y-2">
                                    <div className="w-24 h-4 bg-muted rounded"></div>
                                    <div className="w-16 h-3 bg-muted rounded"></div>
                                  </div>
                                </div>
                                <div className="space-y-2">
                                  <div className="w-full h-4 bg-muted rounded"></div>
                                  <div className="w-3/4 h-4 bg-muted rounded"></div>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    ) : (
                      <Card className="bg-card/50 backdrop-blur-sm border-dashed">
                        <CardContent className="text-center py-12">
                          <MessageCircle className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
                          <h3 className="text-lg font-semibold text-foreground mb-2">No posts yet</h3>
                          <p className="text-muted-foreground">This user hasn't published any posts.</p>
                        </CardContent>
                      </Card>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="languages" className="mt-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {user.languages?.map((language, index) => (
                      <motion.div
                        key={language.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1, duration: 0.4 }}
                      >
                        <Card className="bg-card/80 backdrop-blur-sm border-border/50">
                          <CardHeader className="pb-4">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center border border-border/50">
                                  <span className="text-lg font-bold text-primary">
                                    {language.code.toUpperCase()}
                                  </span>
                                </div>
                                <div>
                                  <h3 className="text-lg font-semibold text-foreground">{language.name}</h3>
                                  <Badge variant="outline" className="mt-1">
                                    {language.level}
                                  </Badge>
                                </div>
                              </div>
                            </div>
                          </CardHeader>
                          <CardContent>
                            <div className="space-y-4">
                              <div className="grid grid-cols-2 gap-4">
                                <div className="text-center p-3 bg-muted/30 rounded-lg">
                                  <p className="text-2xl font-bold text-primary">{language.xp.toLocaleString()}</p>
                                  <p className="text-sm text-muted-foreground">XP Earned</p>
                                </div>
                                <div className="text-center p-3 bg-muted/30 rounded-lg">
                                  <p className="text-2xl font-bold text-orange-500">{language.streak}</p>
                                  <p className="text-sm text-muted-foreground">Day Streak</p>
                                </div>
                              </div>

                              <div>
                                <div className="flex justify-between text-sm mb-2">
                                  <span className="text-muted-foreground">Progress to next level</span>
                                  <span className="font-semibold">{Math.min((language.xp % 1000) / 10, 100).toFixed(0)}%</span>
                                </div>
                                <Progress value={Math.min((language.xp % 1000) / 10, 100)} className="h-2" />
                              </div>

                              <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Study Time</span>
                                <span className="font-semibold">{Math.floor(language.studyTime / 60)}h {language.studyTime % 60}m</span>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    )) || (
                      <Card className="md:col-span-2 bg-card/50 backdrop-blur-sm border-dashed">
                        <CardContent className="text-center py-12">
                          <BookOpen className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
                          <h3 className="text-lg font-semibold text-foreground mb-2">No languages yet</h3>
                          <p className="text-muted-foreground">This user hasn't started learning any languages.</p>
                        </CardContent>
                      </Card>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="achievements" className="mt-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {memoizedAchievements.map((achievement, index) => (
                      <motion.div
                        key={achievement.id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.05, duration: 0.3 }}
                      >
                        <Card className={`bg-card/80 backdrop-blur-sm border-border/50 hover:shadow-lg transition-all hover:scale-105 ${
                          achievement.rarity === 'legendary' ? 'ring-2 ring-yellow-500/20' :
                          achievement.rarity === 'epic' ? 'ring-2 ring-purple-500/20' :
                          achievement.rarity === 'rare' ? 'ring-2 ring-blue-500/20' : ''
                        }`}>
                          <CardContent className="p-6 text-center">
                            <div className={`w-16 h-16 rounded-full flex items-center justify-center ${achievement.color} shadow-lg mx-auto mb-4`}>
                              <span className="text-2xl">{achievement.icon}</span>
                            </div>
                            <h3 className="font-semibold text-foreground mb-2">{achievement.title}</h3>
                            <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{achievement.description}</p>
                            <div className="flex items-center justify-center gap-2">
                              <Badge
                                variant="outline"
                                className={`text-xs ${
                                  achievement.rarity === 'legendary' ? 'border-yellow-500/50 text-yellow-600 bg-yellow-500/10' :
                                  achievement.rarity === 'epic' ? 'border-purple-500/50 text-purple-600 bg-purple-500/10' :
                                  achievement.rarity === 'rare' ? 'border-blue-500/50 text-blue-600 bg-blue-500/10' :
                                  'border-gray-500/50 text-gray-600 bg-gray-500/10'
                                }`}
                              >
                                {achievement.rarity}
                              </Badge>
                              <span className="text-xs text-muted-foreground">
                                {new Date(achievement.date).toLocaleDateString()}
                              </span>
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))}
                  </div>
                </TabsContent>

                <TabsContent value="activity" className="mt-6">
                  <Card className="bg-card/80 backdrop-blur-sm border-border/50">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Activity className="w-5 h-5 text-primary" />
                        <span>Activity Timeline</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ScrollArea className="h-96">
                        <div className="space-y-6">
                          {memoizedActivities.map((activity, index) => (
                            <motion.div
                              key={activity.id}
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: index * 0.1, duration: 0.4 }}
                              className="flex items-start gap-4"
                            >
                              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${activity.color} shadow-md flex-shrink-0`}>
                                <span className="text-white text-lg">{activity.icon}</span>
                              </div>
                              <div className="flex-1 min-w-0 pb-6 border-l-2 border-border/50 pl-6 ml-5">
                                <h3 className="font-semibold text-foreground mb-1">{activity.title}</h3>
                                <p className="text-sm text-muted-foreground mb-2">{activity.description}</p>
                                <p className="text-xs text-muted-foreground">
                                  {new Date(activity.date).toLocaleDateString('en-US', {
                                    weekday: 'long',
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                  })}
                                </p>
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      </ScrollArea>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}