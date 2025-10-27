'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { DifficultyBadge } from './DifficultyBadge'
import { Difficulty, CEFRLevel } from '@/lib/generated/prisma'

interface PracticeCardProps {
  item: any
  type: 'grammar' | 'vocab' | 'story'
  onComplete: (id: string, correct: boolean) => void
}

export function PracticeCard({ item, type, onComplete }: PracticeCardProps) {
  const handleStart = () => {
    // Simulate answering correctly for demo — replace with real quiz UI
    const isCorrect = Math.random() > 0.3 // 70% success rate for demo
    onComplete(item.id, isCorrect)
  }

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader>
        <div className="flex justify-between items-start">
          <CardTitle className="text-lg line-clamp-2">
            {item.title || item.term || item.name}
          </CardTitle>
          <div className="flex flex-col gap-1">
            <DifficultyBadge difficulty={item.difficulty} />
            <DifficultyBadge difficulty={item.level as CEFRLevel} />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground mb-4 line-clamp-3">
          {item.shortDesc || 
           item.definition || 
           item.description?.slice(0, 100) + '...' ||
           'No description available'}
        </p>
        <Button onClick={handleStart} className="w-full">
          Start Practice
        </Button>
      </CardContent>
    </Card>
  )
}