// components/LevelIndicator.tsx
import { Progress } from '@/components/ui/progress';

interface LevelIndicatorProps {
  level: number;
  xpInCurrentLevel: number;
  xpToNextLevel: number;
}

export const LevelIndicator = ({ 
  level, 
  xpInCurrentLevel, 
  xpToNextLevel 
}: LevelIndicatorProps) => {
  const progress = (xpInCurrentLevel / xpToNextLevel) * 100;
  
  return (
    <div className="bg-card rounded-lg p-4 border">
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-semibold">Level {level}</h3>
        <span className="text-sm text-muted-foreground">
          {xpInCurrentLevel} / {xpToNextLevel} XP
        </span>
      </div>
      <Progress value={progress} className="h-2" />
      <p className="text-xs text-muted-foreground mt-2">
        Complete more lessons to level up!
      </p>
    </div>
  );
};