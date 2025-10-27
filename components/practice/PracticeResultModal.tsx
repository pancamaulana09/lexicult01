import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle 
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Trophy, Sparkles } from 'lucide-react'
import { useState, useEffect } from 'react'

interface PracticeResultModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  result: { xp: number; correct: boolean } | null
}

export function PracticeResultModal({ 
  open, 
  onOpenChange, 
  result 
}: PracticeResultModalProps) {
  const [showXP, setShowXP] = useState(false)

  useEffect(() => {
    if (open && result) {
      const timer = setTimeout(() => setShowXP(true), 500)
      return () => clearTimeout(timer)
    } else {
      setShowXP(false)
    }
  }, [open, result])

  if (!result) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center">
            {result.correct ? 'Great Job!' : 'Keep Practicing!'}
          </DialogTitle>
        </DialogHeader>
        
        <div className="flex flex-col items-center py-4">
          {result.correct ? (
            <Trophy className="h-16 w-16 text-yellow-500 mb-4" />
          ) : (
            <Sparkles className="h-16 w-16 text-blue-500 mb-4" />
          )}
          
          <div className="text-center mb-6">
            <p className="text-muted-foreground">
              {result.correct 
                ? 'You earned XP for completing this practice!' 
                : 'Review this topic again to improve your skills.'}
            </p>
          </div>
          
          {showXP && (
            <div className="animate-in slide-in-from-bottom-4 duration-500">
              <div className="bg-secondary rounded-lg p-4 mb-6">
                <p className="text-sm text-muted-foreground">XP Earned</p>
                <p className="text-3xl font-bold text-center">
                  +{result.xp}
                </p>
              </div>
            </div>
          )}
          
          <Button 
            onClick={() => onOpenChange(false)}
            className="w-full"
          >
            Continue Practicing
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}