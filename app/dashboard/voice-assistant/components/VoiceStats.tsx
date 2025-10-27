import { Card } from '@/components/ui/card';
import { MessageCircle, Trophy, Clock, Target, Badge } from 'lucide-react';
import type { Level } from '@/types';

interface VoiceStatsProps {
  isDarkMode: boolean;
  selectedLevel: Level;
  messages: number;
  recentSessions: any[];
}

export const VoiceStats: React.FC<VoiceStatsProps> = ({
  isDarkMode,
  selectedLevel,
  messages,
  recentSessions
}) => (
  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
    <Card className={`p-4 ${isDarkMode ? 'bg-gray-800/50 border-gray-700' : 'bg-white border-gray-200'}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Today's Sessions</p>
          <p className="text-2xl font-bold text-blue-600">{messages}</p>
        </div>
        <MessageCircle className="w-8 h-8 text-blue-600" />
      </div>
    </Card>
    <Card className={`p-4 ${isDarkMode ? 'bg-gray-800/50 border-gray-700' : 'bg-white border-gray-200'}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Avg. Score</p>
          <p className="text-2xl font-bold text-green-600">82%</p>
        </div>
        <Trophy className="w-8 h-8 text-green-600" />
      </div>
    </Card>
    <Card className={`p-4 ${isDarkMode ? 'bg-gray-800/50 border-gray-700' : 'bg-white border-gray-200'}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Total Time</p>
          <p className="text-2xl font-bold text-purple-600">2.5h</p>
        </div>
        <Clock className="w-8 h-8 text-purple-600" />
      </div>
    </Card>
    <Card className={`p-4 ${isDarkMode ? 'bg-gray-800/50 border-gray-700' : 'bg-white border-gray-200'}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Level</p>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="bg-orange-100 text-orange-800 border-orange-200">
              {selectedLevel}
            </Badge>
          </div>
        </div>
        <Target className="w-8 h-8 text-orange-600" />
      </div>
    </Card>
  </div>
);
