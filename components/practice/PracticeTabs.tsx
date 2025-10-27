// components/PracticeTabs.tsx
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BookOpen, FileText } from 'lucide-react';

interface PracticeTabsProps {
  activeTab: 'all' | 'grammar' | 'stories';
  onTabChange: (tab: 'all' | 'grammar' | 'stories') => void;
}

export const PracticeTabs = ({ 
  activeTab, 
  onTabChange 
}: PracticeTabsProps) => {
  return (
    <Tabs value={activeTab} onValueChange={(value) => onTabChange(value as any)} className="mb-6">
      <TabsList className="grid w-full grid-cols-3">
        <TabsTrigger value="all" className="flex items-center gap-2">
          <BookOpen className="h-4 w-4" />
          All Practice
        </TabsTrigger>
        <TabsTrigger value="grammar" className="flex items-center gap-2">
          <BookOpen className="h-4 w-4" />
          Grammar
        </TabsTrigger>
        <TabsTrigger value="stories" className="flex items-center gap-2">
          <FileText className="h-4 w-4" />
          Stories
        </TabsTrigger>
      </TabsList>
    </Tabs>
  );
};