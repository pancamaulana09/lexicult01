// app/profile/[username]/page.tsx
import { notFound } from "next/navigation";
import { Suspense } from "react";

// Components
import ProfileHeader from "./components/ProfileHeader";
import ProfileTabs from "./components/ProfileTabs";
import StatsSection from "./components/StatsSection";

// Skeletons
import ProfileHeaderSkeleton from "./components/skeletons/ProfileHeaderSkeleton";
import StatsSkeleton from "./components/skeletons/StatsSkeleton";
import TabsSkeleton from "./components/skeletons/TabsSkeleton";

import { UserProfile } from "@/types/user";

// Legacy type for profile page (keeping for compatibility)
interface LegacyUserProfile {
  name: string;
  username: string;
  avatar: string;
  level: number;
  xp: number;
  xpToNext: number;
  wordsLearned: number;
  storiesCompleted: number;
  grammarModules: number;
  streak: number;
  bio: string;
  joinDate: Date;
}

// Real API fetch
async function getUserData(username: string): Promise<LegacyUserProfile | null> {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/api/user/${username}`, {
      cache: 'no-store', // Ensure fresh data
    });

    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    const userData = data.user; // The API returns { user: {...}, languages: [...], ... }

    // Transform to LegacyUserProfile format for compatibility
    return {
      name: userData.displayName,
      username: userData.displayName,
      avatar: userData.imageUrl || '/default-avatar.png',
      level: Math.floor(userData.totalXp / 1000) + 1, // Simple level calculation
      xp: userData.totalXp,
      xpToNext: (Math.floor(userData.totalXp / 1000) + 1) * 1000,
      wordsLearned: data.languages?.length || 0, // Approximate vocab count
      storiesCompleted: data.quizProgress?.length || 0, // Approximate story completions
      grammarModules: data.grammarProgress?.length || 0,
      streak: userData.totalStreak,
      bio: userData.bio || '',
      joinDate: new Date(userData.joinDate),
    };
  } catch (error) {
    // console.loglogloglogerror('Failed to fetch user data:', error);
    return null;
  }
}

// Generate SEO metadata dynamically
export async function generateMetadata({ params }: { params: { username: string } }) {
  const user = await getUserData(params.username);
  if (!user) {
    return {
      title: "Pengguna tidak ditemukan | Lexicult",
      description: "Profil pengguna tidak tersedia.",
    };
  }

  return {
    title: `${user.name} (@${user.username}) | Profil - Lexicult`,
    description: `Level ${user.level} • ${user.wordsLearned} kata dipelajari • Streak ${user.streak} hari`,
  };
}

export default async function UserProfilePage({ params }: { params: { username: string } }) {
  const user = await getUserData(params.username);
  if (!user) notFound();

  return (
    <main className="min-h-screen bg-background text-foreground py-8">
      <div className="max-w-4xl mx-auto space-y-6">

        {/* Profile Header */}
        <Suspense fallback={<ProfileHeaderSkeleton />}>
          <ProfileHeader user={user} />
        </Suspense>

        {/* Stats Section */}
        <Suspense fallback={<StatsSkeleton />}>
          <StatsSection user={user} />
        </Suspense>

        {/* Tabs: Posts, Achievements, Settings, etc */}
        <Suspense fallback={<TabsSkeleton />}>
          <ProfileTabs username={params.username} />
        </Suspense>

      </div>
    </main>
  );
}


