// app/page.tsx
'use client'
import { useState } from 'react';
import { useTheme } from '@/hooks/useTheme';
import { LevelSelection } from '@/components/dashboard/LevelSelection';
import { LearningModules } from '@/components/dashboard/LearningModules';
import { InteractiveFeatures } from '@/components/dashboard/InteractiveFeatures';
import type { Level } from '@/types';

export default function Dashboard() {
  const [selectedLevel, setSelectedLevel] = useState<Level>('A1');

  const { isDarkMode, toggleTheme, themeClasses } = useTheme();

  return (
       
          <div className="flex-1 flex flex-col lg:flex-row min-h-0">
            <main className="flex-1 p-4 lg:p-6 overflow-y-auto">
              <LevelSelection
                selectedLevel={selectedLevel}
                setSelectedLevel={setSelectedLevel}
              />
              <LearningModules
                isDarkMode={isDarkMode}
                themeClasses={themeClasses}
              />
              <InteractiveFeatures />
            </main>
          </div>
  )
}