// hooks/useUserStats.ts
import { useState, useEffect } from "react";

export function useUserStats() {
  const [stats, setStats] = useState({
    dueCount: 0,
    totalLearned: 0,
    streak: 0,
    level: "A1",
    xp: 0,
  });

  useEffect(() => {
    const fetchStats = async () => {
      const res = await fetch("/api/stats");
      const data = await res.json();
      setStats(data);
    };
    fetchStats();
  }, []);

  return stats;
}