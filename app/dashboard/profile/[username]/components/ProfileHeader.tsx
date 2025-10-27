// app/profile/[username]/components/ProfileHeader.tsx
"use client";

import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Settings, MoreHorizontal, UserPlus } from "lucide-react";
import Link from "next/link";

interface ProfileHeaderProps {
  user: {
    name: string;
    username: string;
    avatar: string;
    level: number;
    xp: number;
    xpToNext: number;
    bio: string;
  };
}

export default function ProfileHeader({ user }: ProfileHeaderProps) {
  const levelName = getLevelName(user.level);

  return (
    <div className="border-b bg-card">
      <div className="p-6">
        <div className="flex flex-col sm:flex-row sm:items-end gap-4">
          {/* Avatar */}
          <Avatar className="h-20 w-20 border-4 border-background -mt-2">
            <AvatarImage src={user.avatar} alt={user.name} />
            <AvatarFallback>{user.name.split(" ").map(n => n[0]).join("")}</AvatarFallback>
          </Avatar>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <h1 className="text-2xl font-bold">{user.name}</h1>
            <p className="text-muted-foreground">@{user.username}</p>
            {user.bio && <p className="mt-1 text-sm text-foreground">{user.bio}</p>}

            {/* Level & XP */}
            <div className="mt-3">
              <p className="text-sm">
                <strong>Level {user.level}</strong> {levelName} • XP: {user.xp.toLocaleString()} / {user.xpToNext.toLocaleString()}
              </p>
              <Progress value={(user.xp / user.xpToNext) * 100} className="mt-1 h-2" />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-2 mt-2 sm:mt-0">
            <Button variant="default" size="sm" className="gap-2">
              <UserPlus className="h-4 w-4" />
              Tambah Teman
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon">
                  <Settings className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem asChild>
                  <Link href="/settings/profile">Pengaturan Profil</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/settings/language">Preferensi Bahasa</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/settings/account">Akun & Keamanan</Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </div>
  );
}

function getLevelName(level: number): string {
  if (level >= 20) return "Lingua Master";
  if (level >= 15) return "Polyglot";
  if (level >= 10) return "Advanced Learner";
  if (level >= 5) return "Intermediate";
  return "Beginner";
}