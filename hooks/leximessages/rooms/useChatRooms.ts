import { useState, useEffect, useCallback } from "react";
import { ChatRoomWithParticipants } from "@/types/leximessages/room";

export function useChatRooms(userId: number) {
  const [rooms, setRooms] = useState<ChatRoomWithParticipants[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRooms = useCallback(async () => {
    if (!userId) return;

    try {
      setLoading(true);
      setError(null);
      const response = await fetch('/api/messages/rooms');
      if (!response.ok) {
        throw new Error('Failed to fetch rooms');
      }
      const data = await response.json();
      setRooms(data.rooms || []);
    } catch (err) {
      setError("Failed to load chat rooms");
      console.error("Error fetching rooms:", err);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  const refreshRooms = useCallback(() => {
    fetchRooms();
  }, [fetchRooms]);

  useEffect(() => {
    fetchRooms();
  }, [fetchRooms]);

  return { rooms, loading, error, refreshRooms, setRooms };
}