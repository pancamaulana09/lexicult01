import Link from 'next/link'
import { GrammarExamples } from './GrammarExamples'
import { GrammarTips } from './GrammarTips'
import { GrammarProgressTracker } from './GrammarProgressTracker'

export function GrammarDetail({ topic }: { topic: any }) {
  return (
    <div className="space-y-6">
      <div>
        
        <h1 className="text-2xl font-bold mt-2">{topic.title}</h1>
        <p className="text-gray-600 mt-2">{topic.fullDesc}</p>
      </div>
      
      <GrammarProgressTracker progress={topic.userProgress} />
      
      {topic.examples.length > 0 && (
        <GrammarExamples examples={topic.examples} />
      )}
      
      {topic.tips.length > 0 && (
        <GrammarTips tips={topic.tips} />
      )}
      
      {topic.hasQuiz && (
        <div className="mt-6">
          <Link 
            href={`/dashboard/modules/grammar/${topic.id}/quiz`} 
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 inline-block"
          >
            Start Quiz
          </Link>
        </div>
      )}
    </div>
  )
}