'use client';

import React from 'react';
import { Zap, ChevronRight } from 'lucide-react';

interface GrammarSectionProps {
  linkedGrammar: Array<{
    id: string;
    title: string;
    level: string;
  }>;
}

const GrammarSection: React.FC<GrammarSectionProps> = ({ linkedGrammar }) => {
  return (
    <div className="border-t-2 border-gray-200 pt-6" style={{ borderColor: 'var(--border)' }}>
      <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2" style={{ color: 'var(--foreground)' }}>
        <Zap className="text-purple-500" size={24} />
        Grammar Rules
      </h3>
      <div className="space-y-3">
        {linkedGrammar.map(grammar => (
          <div key={grammar.id} className="bg-gradient-to-r from-purple-50 to-purple-100 p-4 rounded-lg border border-purple-200 hover:shadow-md transition cursor-pointer" style={{ background: 'linear-gradient(to right, var(--accent), var(--muted))', borderColor: 'var(--border)' }}>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-bold text-gray-900" style={{ color: 'var(--foreground)' }}>{grammar.title}</p>
                <p className="text-xs text-gray-600 mt-1" style={{ color: 'var(--muted-foreground)' }}>Level: {grammar.level}</p>
              </div>
              <ChevronRight className="text-purple-600" size={20} style={{ color: 'var(--primary)' }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default GrammarSection;