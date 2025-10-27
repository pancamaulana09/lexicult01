import { Badge } from '@/components/ui/badge';
import { Difficulty, CEFRLevel } from '@/lib/generated/prisma';

interface DifficultyBadgeProps {
  difficulty?: Difficulty | CEFRLevel;
}

export function DifficultyBadge({ difficulty }: DifficultyBadgeProps) {
  if (!difficulty) return null;

  const getVariant = () => {
    switch (difficulty) {
      case 'EASY':
      case 'A1':
      case 'A2':
        return 'secondary';
      case 'MEDIUM':
      case 'B1':
      case 'B2':
        return 'default';
      case 'HARD':
      case 'C1':
      case 'C2':
        return 'destructive';
      default:
        return 'secondary';
    }
  };

  return (
    <Badge variant={getVariant()}>
      {difficulty}
    </Badge>
  );
}