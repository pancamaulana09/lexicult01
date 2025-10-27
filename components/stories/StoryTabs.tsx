'use client';

import React from 'react';
import { BookOpen, Lightbulb, Award } from 'lucide-react';

interface StoryTabsProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const StoryTabs: React.FC<StoryTabsProps> = ({ activeTab, onTabChange }) => {
  return (
    <nav className="flex border-b border-gray-200" style={{ borderColor: 'var(--border)' }} role="tablist" aria-label="Story content tabs">
      {['read', 'learn', 'quiz'].map(tab => (
        <button
          key={tab}
          onClick={() => onTabChange(tab)}
          className={`flex-1 py-4 font-semibold transition capitalize ${
            activeTab === tab
              ? 'bg-blue-50 text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
          style={{
            backgroundColor: activeTab === tab ? 'var(--accent)' : 'transparent',
            color: activeTab === tab ? 'var(--primary)' : 'var(--muted-foreground)',
            borderColor: activeTab === tab ? 'var(--primary)' : 'transparent'
          }}
          role="tab"
          aria-selected={activeTab === tab}
          aria-controls={`tabpanel-${tab}`}
          id={`tab-${tab}`}
          aria-label={`Switch to ${tab} tab`}
        >
          {tab === 'read' && <BookOpen className="inline mr-2" size={18} />}
          {tab === 'learn' && <Lightbulb className="inline mr-2" size={18} />}
          {tab === 'quiz' && <Award className="inline mr-2" size={18} />}
          {tab}
        </button>
      ))}
    </nav>
  );
};

export default StoryTabs;