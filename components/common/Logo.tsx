// components/common/Logo.tsx
'use client'
import { motion } from 'framer-motion';
import { Globe } from 'lucide-react';

interface LogoProps {
  isDarkMode: boolean;
}

export const Logo: React.FC<LogoProps> = ({ isDarkMode }) => {
  return (
    <div className="flex items-center mb-6 lg:mb-8">
      <div className="ml-3">
        <div className="text-lg font-bold font-nighty ">
          LEXICULT
        </div>
        <div className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
          Language Learning
        </div>
      </div>
    </div>
  );
};
