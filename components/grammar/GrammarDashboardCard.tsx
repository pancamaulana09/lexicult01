import { XPBadge } from '@/components/shared/XPBadge'
import { LevelIndicator } from '@/components/shared/LevelIndicator'

export function GrammarDashboardCard({ topic }: { topic: any }) {
  const completionPercentage = topic.completed ? 100 : (topic.attempts > 0 ? 50 : 0)
  
  return (
    <div className="border rounded-lg p-4 hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start">
        <h3 className="font-semibold">{topic.title}</h3>
        <LevelIndicator level={topic.level} />
      </div>
      
      <div className="mt-3">
        <div className="flex justify-between text-sm mb-1">
          <span>Progress</span>
          <span>{completionPercentage}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-green-600 h-2 rounded-full" 
            style={{ width: `${completionPercentage}%` }}
          ></div>
        </div>
      </div>
      
      <div className="flex justify-between items-center mt-3">
        <span className="text-xs text-gray-500">
          {topic.completed ? 'Mastered' : `${topic.attempts} attempts`}
        </span>
        <XPBadge xp={topic.xpEarned} />
      </div>
    </div>
  )
}