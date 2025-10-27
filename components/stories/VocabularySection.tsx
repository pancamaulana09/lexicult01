'use client';

import React from 'react';
import { Lightbulb } from 'lucide-react';

interface VocabularySectionProps {
  linkedVocabulary: Array<{
    id: string;
    term: string;
    translation: string;
    partOfSpeech: string;
    level: string;
  }>;
  getLevelBg: (level: string) => string;
}

const VocabularySection: React.FC<VocabularySectionProps> = ({
  linkedVocabulary,
  getLevelBg,
}) => {
  return (
    <div>
      <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2" style={{ color: 'var(--foreground)' }}>
        <Lightbulb className="text-yellow-500" size={24} />
        Vocabulary
      </h3>
      <div className="space-y-3">
        {linkedVocabulary.map(vocab => (
          <div key={vocab.id} className="bg-gradient-to-r from-blue-50 to-blue-100 p-4 rounded-lg border border-blue-200 hover:shadow-md transition" style={{ background: 'linear-gradient(to right, var(--accent), var(--muted))', borderColor: 'var(--border)' }}>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="font-bold text-gray-900" style={{ color: 'var(--foreground)' }}>{vocab.term}</p>
                <p className="text-sm text-gray-600" style={{ color: 'var(--muted-foreground)' }}>{vocab.translation}</p>
                <p className="text-xs text-gray-500 mt-1" style={{ color: 'var(--muted-foreground)' }}>{vocab.partOfSpeech}</p>
              </div>
              <span className={`px-2 py-1 rounded text-xs font-semibold ${getLevelBg(vocab.level)}`} style={{ backgroundColor: 'var(--accent)', color: 'var(--primary)' }}>
                {vocab.level}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default VocabularySection;