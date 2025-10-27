import { GrammarTopicCard } from './GrammarTopicCard'

export function GrammarTopicList({ topics }: { topics: any[] }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {topics.map(topic => (
        <GrammarTopicCard key={topic.id} topic={topic} />
      ))}
    </div>
  )
}