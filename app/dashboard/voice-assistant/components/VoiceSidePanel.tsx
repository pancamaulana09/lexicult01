import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge, CheckCircle } from 'lucide-react';

export const VoiceSidePanel = ({
  isDarkMode,
  currentTopic,
  conversationTopics,
  handleTopicChange,
  recentSessions,
  themeClasses
}) => (
  <div className="space-y-6">
    <Card className={`p-4 ${isDarkMode ? 'bg-gray-800/50 border-gray-700' : 'bg-white border-gray-200'}`}>
      <h3 className="font-semibold mb-3">Conversation Topics</h3>
      <div className="space-y-2">
        {conversationTopics.slice(0, 5).map((topic) => (
          <Button
            key={topic}
            variant={currentTopic === topic ? "default" : "ghost"}
            size="sm"
            className="w-full justify-start"
            onClick={() => handleTopicChange(topic)}
          >
            {topic}
          </Button>
        ))}
      </div>
    </Card>
    <Card className={`p-4 ${isDarkMode ? 'bg-gray-800/50 border-gray-700' : 'bg-white border-gray-200'}`}>
      <h3 className="font-semibold mb-3">Recent Sessions</h3>
      <div className="space-y-3">
        {recentSessions.map((session) => (
          <div key={session.id} className={`p-3 rounded-lg ${isDarkMode ? 'bg-gray-700/50' : 'bg-gray-50'}`}>
            <div className="flex items-center justify-between mb-2">
              <span className="font-medium text-sm">{session.topic}</span>
              {session.completed && <CheckCircle className="w-4 h-4 text-green-600" />}
            </div>
            <div className="flex items-center justify-between text-xs text-gray-500">
              <span>{session.level} • {session.duration}min</span>
              {session.completed && <span className="text-green-600">{session.score}%</span>}
            </div>
          </div>
        ))}
      </div>
    </Card>
    {/* Add VoiceSettings or other components here if needed */}
  </div>
);
