'use client';

import { useState, useEffect, useCallback } from 'react';
import { useUser } from '@clerk/nextjs';

interface Notification {
  id: string;
  type: string;
  title: string;
  description: string;
  read: boolean;
  actionUrl?: string;
  createdAt: string;
}

interface WebSocketNotification {
  type: string;
  data: Notification | { notificationId: string; read: boolean } | { updatedCount: number; read: boolean };
}

export const useNotifications = () => {
  const { user } = useUser();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [ws, setWs] = useState<WebSocket | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  const connectWebSocket = useCallback(() => {
    if (!user?.id) return;

    const websocket = new WebSocket(`ws://localhost:3000/api/messages/ws?user-id=${user.id}`);

    websocket.onopen = () => {
      setIsConnected(true);
      console.log('WebSocket connected for notifications');
    };

    websocket.onmessage = (event) => {
      try {
        const message: WebSocketNotification = JSON.parse(event.data);

        if (message.type === 'notification') {
          const newNotification = message.data as Notification;

          setNotifications(prev => {
            // Check if notification already exists
            const exists = prev.some(n => n.id === newNotification.id);
            if (exists) return prev;

            // Add new notification to the beginning
            return [newNotification, ...prev];
          });
        } else if (message.type === 'NOTIFICATION_READ') {
          const data = message.data as { notificationId: string; read: boolean };
          setNotifications(prev =>
            prev.map(n =>
              n.id === data.notificationId
                ? { ...n, read: true }
                : n
            )
          );
        } else if (message.type === 'ALL_NOTIFICATIONS_READ') {
          setNotifications(prev =>
            prev.map(n => ({ ...n, read: true }))
          );
        }
      } catch (error) {
        console.error('Error parsing WebSocket message:', error);
      }
    };

    websocket.onclose = () => {
      setIsConnected(false);
      console.log('WebSocket disconnected');
      // Attempt to reconnect after a delay
      setTimeout(connectWebSocket, 5000);
    };

    websocket.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    setWs(websocket);
  }, [user?.id]);

  const disconnectWebSocket = useCallback(() => {
    if (ws) {
      ws.close();
      setWs(null);
      setIsConnected(false);
    }
  }, [ws]);

  // Connect when user is available
  useEffect(() => {
    if (user?.id) {
      connectWebSocket();
    }

    return () => {
      disconnectWebSocket();
    };
  }, [user?.id, connectWebSocket, disconnectWebSocket]);

  // Fetch initial notifications
  useEffect(() => {
    const fetchNotifications = async () => {
      if (!user?.id) return;

      try {
        const response = await fetch('/api/notifications');
        if (response.ok) {
          const data = await response.json();
          setNotifications(data.notifications || []);
        }
      } catch (error) {
        console.error('Error fetching notifications:', error);
      }
    };

    fetchNotifications();
  }, [user?.id]);

  const markAsRead = useCallback(async (id: string) => {
    try {
      await fetch(`/api/notifications/${id}/read`, { method: 'PATCH' });
      // Update local state immediately for better UX
      setNotifications(prev =>
        prev.map(n => n.id === id ? { ...n, read: true } : n)
      );
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  }, []);

  const markAllAsRead = useCallback(async () => {
    try {
      await fetch('/api/notifications/mark-all-read', { method: 'PATCH' });
      // Update local state immediately for better UX
      setNotifications(prev =>
        prev.map(n => ({ ...n, read: true }))
      );
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
    }
  }, []);

  const unreadCount = notifications.filter(n => !n.read).length;

  return {
    notifications,
    unreadCount,
    isConnected,
    markAsRead,
    markAllAsRead,
  };
};