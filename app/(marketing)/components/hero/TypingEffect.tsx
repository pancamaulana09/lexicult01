// components/hero/TypingEffect.tsx
'use client';
import { useState, useEffect } from 'react';

interface TypingEffectProps {
  text: string;
  delay?: number;
}

const TypingEffect: React.FC<TypingEffectProps> = ({ text, delay = 50 }) => {
  const [displayText, setDisplayText] = useState('');

  useEffect(() => {
    let currentIndex = 0;
    setDisplayText('');
    const typingInterval = setInterval(() => {
      if (currentIndex < text.length) {
        setDisplayText(prev => prev + text[currentIndex]);
        currentIndex++;
      } else {
        clearInterval(typingInterval);
      }
    }, delay);

    return () => clearInterval(typingInterval);
  }, [text, delay]);

  return (
    <span>
      {displayText}
      <span className="animate-pulse text-orange-400">|</span>
    </span>
  );
};

export default TypingEffect;