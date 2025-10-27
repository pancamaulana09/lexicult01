import { Headphones, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { Level } from '@/types';

interface VoiceHeaderProps {
  isDarkMode: boolean;
  selectedLevel: Level;
  setSelectedLevel: (level: Level) => void;
  toggleTheme: () => void;
}

export const VoiceHeader: React.FC<VoiceHeaderProps> = ({
  isDarkMode,
  selectedLevel,
  setSelectedLevel,
  toggleTheme
}) => (
  <div className="mb-6">
    <div className="flex items-center justify-between mb-4">
      <div>
        <h1 className="text-2xl lg:text-3xl font-bold flex items-center gap-3">
          <div className={`p-2 rounded-xl ${isDarkMode ? 'bg-purple-900/30' : 'bg-purple-100'}`}>
            <Headphones className="w-8 h-8 text-purple-600" />
          </div>
          Voice Assistant
        </h1>
        <p className={`mt-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
          Practice English conversation with AI-powered voice interaction
        </p>
      </div>
      <Button variant="outline" size="sm" className="gap-2">
        <Settings className="w-4 h-4" />
        Settings
      </Button>
    </div>
    {/* Level selection if needed */}
    <div className="flex items-center gap-2">
      <span className="text-sm">Level:</span>
      <Badge variant="outline" className="bg-orange-100 text-orange-800 border-orange-200">
        {selectedLevel}
      </Badge>
      {/* Add a select for changing level if needed */}
    </div>
  </div>
);
