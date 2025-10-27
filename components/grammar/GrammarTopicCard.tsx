import Link from "next/link"
import { XPBadge } from "@/components/shared/XPBadge"
import { LevelIndicator } from "@/components/shared/LevelIndicator"

export function GrammarTopicCard({ topic }: { topic: any }) {
  return (
    <Link href={`/dashboard/modules/grammar/${topic.slug}`}>
      <div className="border rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer">
        <div className="flex justify-between items-start">
          <h3 className="font-semibold text-lg">{topic.title}</h3>
          <LevelIndicator level={topic.level} />
        </div>

        <p className="text-gray-600 text-sm mt-2">{topic.shortDesc}</p>

        <div className="flex justify-between items-center mt-4">
          <span className="text-xs text-gray-500">
            {topic.completed ? "Completed" : "Not completed"}
          </span>
          <XPBadge xp={topic.xpEarned} />
        </div>
      </div>
    </Link>
  )
}
