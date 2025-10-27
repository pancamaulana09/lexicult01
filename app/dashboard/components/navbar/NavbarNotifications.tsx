// components/navbar/NavbarNotifications.tsx
'use client';

import { memo, useState, useCallback, useMemo } from 'react';
import useSWR, { mutate } from 'swr';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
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
import { formatDistanceToNow } from 'date-fns';
import {
  MemoizedBell,
  MemoizedBellDot,
  MemoizedTrophy,
  MemoizedUsers,
  MemoizedMessageCircle,
  MemoizedInfo,
} from './Icons';

const fetcher = (url: string) => fetch(url).then((r) => r.json());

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

const NotificationIcon = memo(({ type }: { type: NotificationType }) => {
  const iconClass = "h-5 w-5 flex-shrink-0";

  switch (type) {
    case 'COMMENT':
      return <MemoizedMessageCircle className={`${iconClass} text-blue-500`} />;
    case 'FOLLOW':
      return <MemoizedUsers className={`${iconClass} text-green-500`} />;
    case 'ACHIEVEMENT':
      return <MemoizedTrophy className={`${iconClass} text-yellow-500`} />;
    case 'SYSTEM':
      return <MemoizedInfo className={`${iconClass} text-purple-500`} />;
    default:
      return <MemoizedBell className={`${iconClass} text-gray-500`} />;
  }
});

NotificationIcon.displayName = 'NotificationIcon';

export const NavbarNotifications = memo(() => {
  const [open, setOpen] = useState(false);
  const { data: notifications = [], isLoading, error } = useSWR<Notification[]>(
    open ? '/api/notifications' : null,
    fetcher,
    {
      keepPreviousData: true,
      refreshInterval: open ? 30000 : 0, // Refresh every 30s when open
    }
  );

  const safeNotifications = Array.isArray(notifications) ? notifications : [];

  const unreadCount = useMemo(
    () => safeNotifications.filter((n) => !n.read).length,
    [safeNotifications]
  );

  const markAsRead = useCallback(async (id: string) => {
    try {
      await fetch(`/api/notifications/${id}/read`, { method: 'PATCH' });
      mutate('/api/notifications');
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
    }
  }, []);

  const markAllAsRead = useCallback(async () => {
    try {
      await fetch('/api/notifications/mark-all-read', { method: 'PATCH' });
      mutate('/api/notifications');
    } catch (error) {
      console.error('Failed to mark all notifications as read:', error);
    }
  }, []);

  const NotificationTriggerIcon = useMemo(() => {
    if (unreadCount > 0) {
      return (
        <motion.div
          className="relative"
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        >
          <MemoizedBellDot className="h-5 w-5" />
          <Badge
            variant="destructive"
            className="absolute -top-1.5 -right-1.5 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs font-bold animate-pulse"
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </Badge>
        </motion.div>
      );
    }
    return <MemoizedBell className="h-5 w-5" />;
  }, [unreadCount]);

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="rounded-full relative hover:bg-accent transition-colors"
          aria-label={`Notifications ${unreadCount > 0 ? `(${unreadCount} unread)` : ''}`}
        >
          {NotificationTriggerIcon}
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className="w-80 max-h-96 overflow-hidden shadow-xl border-0 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80"
        sideOffset={10}
      >
        <AnimatePresence mode="wait">
          {open && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="p-0"
            >
              <div className="p-4 border-b">
                <div className="flex justify-between items-center">
                  <DropdownMenuLabel className="text-base font-semibold p-0">
                    Notifications
                  </DropdownMenuLabel>
                  {unreadCount > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-auto p-2 text-xs hover:bg-accent/50 transition-colors"
                      onClick={markAllAsRead}
                      disabled={isLoading}
                    >
                      Mark all read
                    </Button>
                  )}
                </div>
                {unreadCount > 0 && (
                  <p className="text-xs text-muted-foreground mt-1">
                    {unreadCount} unread notification{unreadCount !== 1 ? 's' : ''}
                  </p>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto">
                {error ? (
                  <div className="p-4 text-center text-sm text-destructive">
                    Failed to load notifications
                  </div>
                ) : isLoading ? (
                  <div className="p-4 space-y-3">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="animate-pulse">
                        <div className="flex items-start gap-3">
                          <div className="w-5 h-5 bg-muted rounded" />
                          <div className="flex-1 space-y-2">
                            <div className="h-4 bg-muted rounded w-3/4" />
                            <div className="h-3 bg-muted rounded w-1/2" />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : safeNotifications.length === 0 ? (
                  <div className="p-8 text-center">
                    <MemoizedBell className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">No notifications yet</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      We'll notify you when something important happens
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-border">
                    {safeNotifications.map((n, index) => (
                      <motion.div
                        key={n.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05, duration: 0.2 }}
                      >
                        <DropdownMenuItem
                          className={`flex flex-col items-start p-4 cursor-pointer hover:bg-accent/50 transition-colors ${
                            !n.read ? 'bg-accent/20 border-l-2 border-l-primary' : ''
                          }`}
                          onClick={() => markAsRead(n.id)}
                          asChild
                        >
                          <Link href={n.actionUrl || '#'} className="w-full">
                            <div className="flex items-start gap-3 w-full">
                              <NotificationIcon type={n.type} />
                              <div className="flex-1 min-w-0">
                                <div className="flex justify-between items-start mb-1">
                                  <h4 className="font-semibold text-sm truncate pr-2">
                                    {n.title}
                                  </h4>
                                  {!n.read && (
                                    <div className="h-2 w-2 bg-primary rounded-full flex-shrink-0 mt-1" />
                                  )}
                                </div>
                                <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                                  {n.description}
                                </p>
                                <p className="text-xs text-muted-foreground mt-2 font-medium">
                                  {formatDistanceToNow(new Date(n.createdAt), {
                                    addSuffix: true,
                                  })}
                                </p>
                              </div>
                            </div>
                          </Link>
                        </DropdownMenuItem>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>

              {safeNotifications.length > 0 && (
                <>
                  <DropdownMenuSeparator className="m-0" />
                  <div className="p-2">
                    <Button
                      variant="ghost"
                      className="w-full justify-start hover:bg-accent/50 transition-colors"
                      asChild
                    >
                      <Link href="/notifications" className="text-sm">
                        View all notifications
                      </Link>
                    </Button>
                  </div>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </DropdownMenuContent>
    </DropdownMenu>
  );
});

NavbarNotifications.displayName = 'NavbarNotifications';
