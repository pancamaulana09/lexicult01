'use client';

import { useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { formatDistanceToNow } from 'date-fns';
import useSWR, { mutate } from 'swr';

import { Button } from '@/components/ui/button';
import { useTheme } from 'next-themes';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { UserButton, useUser } from '@clerk/nextjs';
import { SidebarTrigger } from '@/components/ui/sidebar';

// Lucide Icons
import {
  Zap,
  Award,
  Bell,
  BellDot,
  Check,
  Users,
  MessageCircle,
  Trophy,
  Info,
  Sun,
  Moon,
  Flame,
} from 'lucide-react';

// Components
import { UserSearch } from './UserSearch';

// Types
type NotificationType = 'ACHIEVEMENT' | 'COMMENT' | 'FOLLOW' | 'SYSTEM';

interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  description: string;
  createdAt: string;
  read: boolean;
  actionUrl?: string;
}

interface UserStats {
  totalXp: number;
  level: string;
  totalStreak: number;
}

interface SocialStats {
  followers: number;
  following: number;
}

// Fetcher
const fetcher = (url: string) => fetch(url).then((res) => res.json());

// Memoized Icons
const MemoizedZap = () => <Zap className="h-5 w-5 text-amber-500" />;
const MemoizedAward = () => <Award className="h-5 w-5 text-amber-500" />;
const MemoizedFire = () => <Flame className="h-5 w-5 text-orange-500" />;
const MemoizedUsers = () => <Users className="h-5 w-5 text-blue-500" />;
const MemoizedMessageCircle = () => <MessageCircle className="h-5 w-5 text-green-500" />;
const MemoizedTrophy = () => <Trophy className="h-5 w-5 text-yellow-500" />;
const MemoizedInfo = () => <Info className="h-5 w-5 text-gray-500" />;
const MemoizedBellDot = () => <BellDot className="h-[1.2rem] w-[1.2rem]" />;
const MemoizedBell = () => <Bell className="h-[1.2rem] w-[1.2rem]" />;

// Notification Icon
const NotificationIcon = ({ type }: { type: NotificationType }) => {
  switch (type) {
    case 'COMMENT': return <MemoizedMessageCircle />;
    case 'FOLLOW': return <MemoizedUsers />;
    case 'ACHIEVEMENT': return <MemoizedTrophy />;
    case 'SYSTEM': return <MemoizedInfo />;
    default: return <MemoizedBell />;
  }
};

// Format time
const useFormattedTime = (dateString: string) => {
  return useMemo(() => {
    return formatDistanceToNow(new Date(dateString), { addSuffix: true });
  }, [dateString]);
};

// Notification Item
const NotificationItem = ({ notification, onMarkRead }: {
  notification: Notification;
  onMarkRead: (id: string) => Promise<void>;
}) => {
  const formattedTime = useFormattedTime(notification.createdAt);

  return (
    <DropdownMenuItem
      key={notification.id}
      className={`flex flex-col items-start p-3 cursor-pointer ${!notification.read ? 'bg-accent/20' : ''}`}
      onClick={async () => {
        await onMarkRead(notification.id);
        if (notification.actionUrl) window.location.href = notification.actionUrl;
      }}
    >
      <div className="flex items-start gap-3 w-full">
        <div className="mt-1"><NotificationIcon type={notification.type} /></div>
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-start">
            <h4 className="font-semibold text-sm truncate">{notification.title}</h4>
            {!notification.read && (
              <span className="h-2 w-2 bg-primary rounded-full ml-2 block" />
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
            {notification.description}
          </p>
          <div className="flex items-center justify-between mt-2">
            <span className="text-xs text-muted-foreground">{formattedTime}</span>
            {!notification.read && (
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 p-0 hover:bg-transparent"
                onClick={async (e) => {
                  e.stopPropagation();
                  await onMarkRead(notification.id);
                }}
              >
                <Check className="h-3 w-3" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </DropdownMenuItem>
  );
};

// Skeleton loader
const NotificationSkeleton = () => (
  <div className="p-3 space-y-2">
    <div className="h-4 bg-muted rounded w-3/4 animate-pulse"></div>
    <div className="h-3 bg-muted rounded w-full animate-pulse"></div>
    <div className="h-3 bg-muted rounded w-1/2 animate-pulse"></div>
  </div>
);

export default function Navbar() {
  const { user: clerkUser } = useUser();
  const { theme, setTheme } = useTheme();
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);

  // Fetch user stats
  const { data: stats } = useSWR<UserStats>(
    clerkUser ? '/api/user/stats' : null,
    fetcher,
    { revalidateOnFocus: false }
  );

  // Fetch notifications only when dropdown is open
  const { data: notifications = [], isLoading: notifLoading } = useSWR<Notification[]>(
    clerkUser && isNotificationOpen ? '/api/notifications' : null,
    fetcher,
    { revalidateOnFocus: false, keepPreviousData: true }
  );

  // Fetch social stats
  const { data: social } = useSWR<SocialStats>(
    clerkUser ? '/api/user/social' : null,
    fetcher,
    { revalidateOnFocus: false }
  );

  // Derived state
  const unreadCount = useMemo(() => notifications.filter((n) => !n.read).length, [notifications]);

  // Handlers
  const markAsRead = useCallback(async (id: string) => {
    await fetch(`/api/notifications/${id}/read`, { method: 'PATCH' });
    mutate('/api/notifications');
  }, []);

  const markAllAsRead = useCallback(async () => {
    await fetch('/api/notifications/mark-all-read', { method: 'PATCH' });
    mutate('/api/notifications');
  }, []);

  const handleMarkAllClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      markAllAsRead();
    },
    [markAllAsRead]
  );

  // Notification trigger icon
  const NotificationTriggerIcon = useMemo(() => (
    unreadCount > 0 ? (
      <div className="relative">
        <MemoizedBellDot />
        <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-destructive text-white text-xs flex items-center justify-center font-bold">
          {unreadCount > 9 ? '9+' : unreadCount}
        </span>
      </div>
    ) : <MemoizedBell />
  ), [unreadCount]);

  return (
    <nav className="h-14 px-4 flex items-center justify-between sticky top-0 bg-background z-50 border-b">
      {/* LEFT: Sidebar trigger + Pro button */}
      <div className="flex items-center gap-2">
        <SidebarTrigger />
        <Button
          variant="ghost"
          size="sm"
          className="flex gap-1 rounded-full hover:bg-accent"
          onClick={() => (window.location.href = '/upgrade')}
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-amber-500" viewBox="0 0 20 20" fill="currentColor">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.462a1 1 0 00.95-.69l1.07-3.292z" />
          </svg>
          <span className="hidden sm:inline text-sm">Upgrade to Pro</span>
        </Button>
      </div>

      {/* CENTER: User Search */}
      <UserSearch />

      {/* RIGHT: Stats, Notifications, Social, Theme, User */}
      <div className="flex items-center gap-3">
        {/* XP */}
        <div className="hidden sm:flex items-center gap-2 rounded-md bg-primary/10 px-3 py-2 text-sm font-medium text-primary">
          <MemoizedZap />
          <span>{stats?.totalXp?.toLocaleString() ?? 0} XP</span>
        </div>

        {/* Level */}
        <div className="hidden sm:flex items-center gap-2 rounded-md bg-secondary/10 px-3 py-2 text-sm font-medium text-secondary">
          <MemoizedAward />
          <span>Level {stats?.level || 'A1'}</span>
        </div>

        {/* Streak */}
        <div className="flex items-center gap-1 sm:gap-2 rounded-md bg-orange-500/10 px-2 sm:px-3 py-2 text-sm font-medium text-orange-600 dark:text-orange-400">
          <MemoizedFire />
          <span className="sm:inline hidden">{stats?.totalStreak || 0} day</span>
          <span className="sm:hidden inline">{stats?.totalStreak || 0}</span>
        </div>

        {/* Notifications */}
        <DropdownMenu open={isNotificationOpen} onOpenChange={setIsNotificationOpen}>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="rounded-full relative">
              {NotificationTriggerIcon}
              <span className="sr-only">Open notifications</span>
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-80 max-h-96 overflow-y-auto" sideOffset={10}>
            <AnimatePresence>
              {isNotificationOpen && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.15 }}
                >
                  <DropdownMenuLabel className="flex justify-between items-center">
                    <span>Notifications</span>
                    {unreadCount > 0 && (
                      <Button variant="ghost" size="sm" className="h-auto p-0 text-xs" onClick={handleMarkAllClick}>
                        Mark all read
                      </Button>
                    )}
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />

                  {notifLoading ? (
                    <>
                      <NotificationSkeleton />
                      <NotificationSkeleton />
                      <NotificationSkeleton />
                    </>
                  ) : notifications?.length === 0 ? (
                    <div className="py-6 text-center text-sm text-muted-foreground">No notifications</div>
                  ) : (
                    notifications.map((n) => <NotificationItem key={n.id} notification={n} onMarkRead={markAsRead} />)
                  )}

                  <DropdownMenuSeparator />
                  <div className="p-2">
                    <Button variant="ghost" className="w-full justify-start" onClick={() => (window.location.href = '/notifications')}>
                      View all notifications
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Social */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="rounded-full px-2 sm:px-3">
              <MemoizedUsers />
              <span className="hidden sm:inline ml-1 text-sm">{social?.followers || 0}</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Social</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              Followers: <span className="font-medium ml-1">{social?.followers || 0}</span>
            </DropdownMenuItem>
            <DropdownMenuItem>
              Following: <span className="font-medium ml-1">{social?.following || 0}</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => (window.location.href = '/community')}>
              Open Community
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Theme Toggle */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="rounded-full relative">
              <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
              <span className="sr-only">Toggle theme</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => setTheme('light')}>Light</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setTheme('dark')}>Dark</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setTheme('system')}>System</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* User Profile */}
        <UserButton afterSignOutUrl="/" />
      </div>
    </nav>
  );
}
