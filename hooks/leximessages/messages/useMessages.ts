import { useState, useEffect, useCallback } from "react";
import { Message } from "@/types/leximessages/message";

export function useMessages(roomId: string, userId: number) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(true);
  const [cursor, setCursor] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchMessages = useCallback(async (loadMore = false) => {
    if (!roomId) return;

    try {
      if (!loadMore) {
        setLoading(true);
      }
      setError(null);

      const response = await fetch(`/api/messages/room/${roomId}/messages`);
      if (!response.ok) {
        throw new Error('Failed to fetch messages');
      }

      const data = await response.json();
      const fetchedMessages = data.messages || [];

      if (loadMore) {
        setMessages((prev) => [...prev, ...fetchedMessages]);
      } else {
        setMessages(fetchedMessages);
      }

      // For now, assume no pagination in API
      setHasMore(false);
      setCursor(null);
    } catch (err) {
      setError("Failed to load messages");
      console.error("Error fetching messages:", err);
    } finally {
      if (!loadMore) {
        setLoading(false);
      }
    }
  }, [roomId]);

  const loadMoreMessages = () => {
    if (hasMore && !loading) {
      fetchMessages(true);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, [roomId, fetchMessages]);

  // Mark messages as read when room changes
  useEffect(() => {
    if (roomId && userId) {
      // Use API route for marking as read - this endpoint doesn't exist yet
      // For now, we'll skip this functionality
      console.log('Would mark messages as read for room:', roomId);
    }
  }, [roomId, userId]);

  const addMessage = (message: Message) => {
    setMessages((prev) => [...prev, message]);
  };

  const removeMessage = (messageId: string) => {
    setMessages((prev) => prev.filter((msg) => msg.id !== messageId));
  };

  return {
    messages,
    loading,
    error,
    hasMore,
    loadMoreMessages,
    setMessages,
    addMessage,
    removeMessage,
  };
}