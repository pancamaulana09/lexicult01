// useAudio.ts
import { useState } from "react";

export const useAudio = () => {
  const [isMuted, setIsMuted] = useState(false);

  const playAudio = (text: string) => {
    if ('speechSynthesis' in window && !isMuted) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'de-DE';
      utterance.rate = 0.8;
      speechSynthesis.speak(utterance);
    }
  };

  return { isMuted, setIsMuted, playAudio };
};
