export function QuizProgress({
  progress,
  current,
  total,
}: {
  progress: number
  current: number
  total: number
}) {
  return (
    <div className="space-y-2">
      {/* Header */}
      <div className="flex justify-between text-sm text-muted-foreground">
        <span>
          Question <span className="font-medium">{current}</span> of {total}
        </span>
        <span className="font-medium">{Math.round(progress)}%</span>
      </div>

      {/* Progress Bar */}
      <div
        className="w-full bg-muted rounded-full h-2 overflow-hidden"
        role="progressbar"
        aria-valuenow={progress}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="bg-primary h-2 rounded-full transition-all duration-500 ease-in-out"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  )
}
