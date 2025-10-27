// components/ProgressBar.tsx
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

interface ProgressBarProps {
  value: number;
  max?: number;
  className?: string;
  showPercentage?: boolean;
}

export const ProgressBar = ({ 
  value, 
  max = 100, 
  className,
  showPercentage = false
}: ProgressBarProps) => {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));
  
  return (
    <div className={cn("w-full", className)}>
      <Progress value={percentage} max={max} className="h-2" />
      {showPercentage && (
        <div className="text-xs text-muted-foreground mt-1 text-right">
          {Math.round(percentage)}%
        </div>
      )}
    </div>
  );
};