// app/profile/[username]/components/ProfileTabs.tsx
"use client";

import Image from "next/image";
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { formatDistanceToNow } from "date-fns";
import { id } from "date-fns/locale";
import {
  MessageCircle,
  Heart,
  Send,
  X,
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";

// --- Mock data ---
const mockPosts = [
  {
    id: "1",
    title: "Tips belajar kosa kata",
    snippet: "Gunakan flashcard harian...",
    likes: 24,
    comments: 5,
    date: new Date(Date.now() - 1000 * 60 * 60 * 5),
  },
  {
    id: "2",
    title: "Apa itu subjunctive mood?",
    snippet: "Sering digunakan dalam...",
    likes: 42,
    comments: 12,
    date: new Date(Date.now() - 1000 * 60 * 60 * 24),
  },
];

const mockStories = [
  {
    id: "1",
    title: "Pasar Tradisional",
    level: "A2",
    progress: 70,
    image: "/story1.jpg",
  },
  {
    id: "2",
    title: "Liburan di Bali",
    level: "B1",
    progress: 100,
    image: "/story2.jpg",
  },
];

const mockAchievements = [
  {
    id: "1",
    name: "Streak 7 Hari",
    desc: "Belajar setiap hari selama 7 hari",
    icon: "🔥",
    earned: new Date(2024, 5, 10),
  },
  {
    id: "2",
    name: "1000 Kata!",
    desc: "Mempelajari 1000 kata pertama",
    icon: "🎉",
    earned: new Date(2024, 4, 3),
  },
  {
    id: "3",
    name: "Grammar Pro",
    desc: "Menyelesaikan 10 modul tata bahasa",
    icon: "🏆",
    earned: new Date(2024, 3, 15),
  },
];

const mockFriends = [
  { name: "Maria Putri", username: "mariaputri", avatar: "/avatar2.jpg" },
  { name: "Budi Prasetyo", username: "budiprasetyo", avatar: "/avatar3.jpg" },
  { name: "Siti Nurhaliza", username: "sitinurhaliza", avatar: "/avatar4.jpg" },
];

export default function ProfileTabs({ username }: { username: string }) {
  return (
    <TooltipProvider>
      <Tabs defaultValue="posts" className="px-4">
        <TabsList className="grid grid-cols-4 mb-6 w-full">
          <TabsTrigger value="posts">Postingan</TabsTrigger>
          <TabsTrigger value="stories">Cerita</TabsTrigger>
          <TabsTrigger value="achievements">Prestasi</TabsTrigger>
          <TabsTrigger value="friends">Teman</TabsTrigger>
        </TabsList>

        {/* Posts */}
        <TabsContent value="posts">
          {mockPosts.map((post) => (
            <Card
              key={post.id}
              className="p-4 mb-4 hover:shadow-md transition-shadow"
            >
              <h3 className="font-bold">{post.title}</h3>
              <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                {post.snippet}
              </p>
              <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
                <span>
                  {formatDistanceToNow(post.date, {
                    addSuffix: true,
                    locale: id,
                  })}
                </span>
                <span className="flex items-center gap-1">
                  <Heart className="h-3 w-3" />
                  {post.likes}
                </span>
                <span className="flex items-center gap-1">
                  <MessageCircle className="h-3 w-3" />
                  {post.comments}
                </span>
              </div>
            </Card>
          ))}
        </TabsContent>

        {/* Stories */}
        <TabsContent value="stories">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {mockStories.map((story) => (
              <Card
                key={story.id}
                className="overflow-hidden hover:shadow-md transition-shadow"
              >
                <Image
                  src={story.image}
                  alt={story.title}
                  width={400}
                  height={200}
                  className="w-full h-32 object-cover"
                />
                <div className="p-4">
                  <h3 className="font-bold">{story.title}</h3>
                  <p className="text-xs text-muted-foreground">
                    Level {story.level}
                  </p>
                  <Progress value={story.progress} className="mt-2 h-1.5" />
                  <Button
                    size="sm"
                    className="mt-3 w-full"
                    variant={story.progress < 100 ? "default" : "secondary"}
                  >
                    {story.progress < 100
                      ? "Lanjutkan Membaca"
                      : "Selesai"}
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Achievements */}
        <TabsContent value="achievements">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {mockAchievements.map((ach) => (
              <Tooltip key={ach.id}>
                <TooltipTrigger asChild>
                  <Card className="p-4 flex items-center gap-3 hover:shadow-md transition-shadow cursor-help">
                    <span className="text-2xl">{ach.icon}</span>
                    <div>
                      <p className="font-bold">{ach.name}</p>
                      <p className="text-xs text-muted-foreground">
                        Diperoleh{" "}
                        {formatDistanceToNow(ach.earned, {
                          addSuffix: true,
                          locale: id,
                        })}
                      </p>
                    </div>
                  </Card>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{ach.desc}</p>
                </TooltipContent>
              </Tooltip>
            ))}
          </div>
        </TabsContent>

        {/* Friends */}
        <TabsContent value="friends">
          <div className="space-y-3">
            {mockFriends.map((friend) => (
              <Card
                key={friend.username}
                className="p-3 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={friend.avatar} alt={friend.name} />
                    <AvatarFallback>{friend.name[0]}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">{friend.name}</p>
                    <p className="text-xs text-muted-foreground">
                      @{friend.username}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" className="gap-1">
                    <Send className="h-3 w-3" />
                    Pesan
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-destructive"
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </TooltipProvider>
  );
}
