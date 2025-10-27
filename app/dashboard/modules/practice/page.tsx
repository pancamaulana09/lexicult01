// app/dashboard/modules/practice/page.tsx
'use client';

import { useState, useMemo, useCallback } from 'react';
import { usePracticeData } from '@/hooks/usePracticeData';
import { PracticeHeader } from '@/components/practice/PracticeHeader';
import { PracticeTabs } from '@/components/practice/PracticeTabs';
import { PracticeGrid } from '@/components/practice/PracticeGrid';
import { PracticeStats } from '@/components/practice/PracticeStats';
import { LevelIndicator } from '@/components/practice/LevelIndicator';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { RefreshCw, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Search, Filter } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function PracticePage() {
  const { data, isLoading, isError, mutate } = usePracticeData();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'grammar' | 'stories'>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');
  const [selectedLevel, setSelectedLevel] = useState<string>('all');

  // Filter + search logic
  const filteredData = useMemo(() => {
    if (!data) return { grammarTopics: [], stories: [] };

    const matches = (text: string) =>
      text.toLowerCase().includes(searchTerm.toLowerCase());

    const filterItems = (items: any[]) => {
      let filtered = items;

      // Search filter
      if (searchTerm) {
        filtered = filtered.filter(
          (item) => matches(item.title) || matches(item.description ?? '')
        );
      }

      // Difficulty filter
      if (selectedDifficulty !== 'all') {
        filtered = filtered.filter((item) => item.difficulty === selectedDifficulty);
      }

      // Level filter
      if (selectedLevel !== 'all') {
        filtered = filtered.filter((item) => item.level === selectedLevel);
      }

      return filtered;
    };

    return {
      grammarTopics: filterItems(data.grammarTopics),
      stories: filterItems(data.stories),
    };
  }, [data, searchTerm, selectedDifficulty, selectedLevel]);

  // Handlers
  const handleRetry = useCallback(() => mutate(), [mutate]);
  const handleClearSearch = useCallback(() => {
    setSearchTerm('');
    setSelectedDifficulty('all');
    setSelectedLevel('all');
  }, []);

  // --- Error state ---
  if (isError) {
    return (
      <div className="container py-8">
        <div className="flex flex-col items-center justify-center py-16 rounded-xl border border-dashed border-border bg-muted/30 text-center">
          <div className="bg-destructive/10 text-destructive p-4 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
            <RefreshCw className="h-8 w-8" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Error Loading Practice Data</h2>
          <p className="text-muted-foreground mb-6">
            Please check your connection and try again.
          </p>
          <Button onClick={handleRetry} className="flex items-center gap-2">
            <RefreshCw className="h-4 w-4" />
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-6 md:py-10">
      {/* Header */}
      <header className="mb-8 md:mb-12">
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight mb-2">
          Practice
        </h1>
        <p className="text-muted-foreground text-base md:text-lg">
          Strengthen your language skills with interactive exercises
        </p>
      </header>

      {/* Loading skeleton */}
      {isLoading ? (
        <div className="space-y-8">
          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-24 w-full rounded-xl" />
            ))}
          </div>

          {/* Search + Tabs */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-4 sm:items-center">
              <Skeleton className="h-10 w-full sm:w-72 rounded-md" />
              <Skeleton className="h-10 w-10 rounded-md" />
            </div>
            <Skeleton className="h-12 w-full rounded-lg" />
          </div>

          {/* Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-64 w-full rounded-xl" />
            ))}
          </div>
        </div>
      ) : (
        <>
          {data && (
            <section className="space-y-10">
              {/* User stats */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                  <PracticeStats
                    totalXp={data.userStats.totalXp}
                    streak={data.userStats.streak}
                    level={data.userStats.level}
                  />
                </div>
                <LevelIndicator
                  level={data.userStats.level}
                  xpInCurrentLevel={data.userStats.xpInCurrentLevel}
                  xpToNextLevel={data.userStats.xpToNextLevel}
                />
              </div>

              {/* Search + Tabs */}
              <div className="space-y-4">
                {/* Enhanced Search Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-semibold">Practice Modules</h2>
                    <p className="text-muted-foreground">
                      Choose from grammar topics and stories to practice
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-3 w-full md:w-auto">
                    <div className="relative flex-grow md:flex-grow-0">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search practice items..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 md:w-64"
                      />
                      {searchTerm && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="absolute right-1 top-1/2 transform -translate-y-1/2 h-6 w-6 p-0"
                          onClick={handleClearSearch}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      )}
                    </div>

                    <Select value={selectedDifficulty} onValueChange={setSelectedDifficulty}>
                      <SelectTrigger className="w-32">
                        <SelectValue placeholder="Difficulty" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Levels</SelectItem>
                        <SelectItem value="EASY">Easy</SelectItem>
                        <SelectItem value="MEDIUM">Medium</SelectItem>
                        <SelectItem value="HARD">Hard</SelectItem>
                      </SelectContent>
                    </Select>

                    <Select value={selectedLevel} onValueChange={setSelectedLevel}>
                      <SelectTrigger className="w-28">
                        <SelectValue placeholder="CEFR" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Levels</SelectItem>
                        <SelectItem value="A1">A1</SelectItem>
                        <SelectItem value="A2">A2</SelectItem>
                        <SelectItem value="B1">B1</SelectItem>
                        <SelectItem value="B2">B2</SelectItem>
                        <SelectItem value="C1">C1</SelectItem>
                        <SelectItem value="C2">C2</SelectItem>
                      </SelectContent>
                    </Select>

                    {(searchTerm || selectedDifficulty !== 'all' || selectedLevel !== 'all') && (
                      <Button variant="outline" onClick={handleClearSearch}>
                        <X className="h-4 w-4 mr-2" />
                        Clear
                      </Button>
                    )}
                  </div>
                </div>

                <PracticeTabs
                  activeTab={activeTab}
                  onTabChange={setActiveTab}
                />
              </div>
            </section>
          )}

          {/* Practice grid */}
          <section className="mt-8">
            <div className="mb-4 flex items-center justify-between">
              <div className="text-sm text-muted-foreground">
                {activeTab === 'all' && (
                  <>
                    {filteredData.grammarTopics.length + filteredData.stories.length} items
                    {filteredData.grammarTopics.length > 0 && filteredData.stories.length > 0 &&
                      ` (${filteredData.grammarTopics.length} grammar, ${filteredData.stories.length} stories)`
                    }
                  </>
                )}
                {activeTab === 'grammar' && `${filteredData.grammarTopics.length} grammar topics`}
                {activeTab === 'stories' && `${filteredData.stories.length} stories`}
              </div>
            </div>

            <PracticeGrid
              grammarTopics={filteredData.grammarTopics}
              stories={filteredData.stories}
              activeTab={activeTab}
            />

            {/* Empty state */}
            {filteredData.grammarTopics.length === 0 &&
              filteredData.stories.length === 0 && (
                <div className="flex flex-col items-center justify-center py-16 rounded-xl border border-dashed border-border bg-muted/30 text-center">
                  <div className="bg-muted p-3 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-8 w-8 text-muted-foreground"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  </div>
                  <h3 className="text-xl font-semibold mb-2">
                    No practice items found
                  </h3>
                  <p className="text-muted-foreground mb-6">
                    {searchTerm || selectedDifficulty !== 'all' || selectedLevel !== 'all'
                      ? 'No items match your current filters. Try adjusting your search criteria.'
                      : 'There are currently no practice items available.'}
                  </p>
                  {(searchTerm || selectedDifficulty !== 'all' || selectedLevel !== 'all') && (
                    <Button onClick={handleClearSearch} variant="outline">
                      <X className="h-4 w-4 mr-2" />
                      Clear Filters
                    </Button>
                  )}
                </div>
              )}
          </section>
        </>
      )}
    </div>
  );
}
