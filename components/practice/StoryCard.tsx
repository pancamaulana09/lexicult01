// components/StoryCard.tsx
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ProgressBar } from './ProgressBar';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { FileText, CheckCircle, Play, Clock, Zap } from 'lucide-react';
import { PracticeItem } from '@/types/practice';

interface StoryCardProps {
  item: PracticeItem;
}

export const StoryCard = ({ item }: StoryCardProps) => {
  const getProgressValue = () => {
    if (item.progressStatus === 'completed') return 100;
    if (item.progressStatus === 'in-progress' && item.progress) {
      return Math.min(100, item.progress.attempts * 33);
    }
    return 0;
  };

  const getStatusText = () => {
    switch (item.progressStatus) {
      case 'completed': return 'Completed';
      case 'in-progress': return 'In Progress';
      default: return 'Not Started';
    }
  };

  const getStatusIcon = () => {
    if (item.progressStatus === 'completed') {
      return <CheckCircle className="h-4 w-4 text-green-500" />;
    }
    if (item.progressStatus === 'in-progress') {
      return <Play className="h-4 w-4 text-blue-500" />;
    }
    return <FileText className="h-4 w-4 text-gray-400" />;
  };

  return (
    <Card className="flex flex-col h-full transition-all hover:shadow-md hover:border-primary">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <div className="flex items-center gap-2">
            <div className="bg-purple-100 dark:bg-purple-900 p-2 rounded-lg">
              <FileText className="h-5 w-5 text-purple-600 dark:text-purple-300" />
            </div>
            <div>
              <h3 className="font-semibold text-lg line-clamp-1">{item.title}</h3>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="secondary" className="text-xs">{item.level}</Badge>
                <Badge variant="outline" className="text-xs">{item.difficulty}</Badge>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {getStatusIcon()}
            <span className="text-xs text-muted-foreground">{getStatusText()}</span>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="flex-grow">
        <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
          {item.description}
        </p>
        
        <div className="space-y-3">
          <div className="flex justify-between text-sm">
            <div className="flex items-center gap-1">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <span>{item.timeEstimate} min</span>
            </div>
            <div className="flex items-center gap-1">
              <Zap className="h-4 w-4 text-muted-foreground" />
              <span>{item.xpReward} XP</span>
            </div>
          </div>
          
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Progress</span>
              <span>{getProgressValue()}%</span>
            </div>
            <ProgressBar value={getProgressValue()} showPercentage />
          </div>
        </div>
      </CardContent>
      
      <CardFooter>
        <Link href={`/practice/story/${item.slug}`} className="w-full">
          <Button className="w-full">
            {item.progressStatus === 'completed' ? 'Read Again' : 'Start Story'}
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
};