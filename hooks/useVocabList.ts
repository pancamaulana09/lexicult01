// hooks/useVocabList.ts
import { useState, useEffect } from "react";

export function useVocabList() {
  const [vocab, setVocab] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchVocab = async () => {
    const res = await fetch("/api/vocab");
    const data = await res.json();
    setVocab(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchVocab();
  }, []);

  return { vocab, loading, refresh: fetchVocab };
}