"use client";
import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { Search, Clock, Award, BookOpen, Play, Grid, List, Bookmark } from 'lucide-react';
import { useStories } from '@/hooks/useStories';
import { StoryCard } from '@/components/stories/StoryCard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useUser } from '@clerk/nextjs';

const StoriesPage = () => {
  const { user } = useUser();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLevel, setSelectedLevel] = useState('ALL');
  const [selectedDifficulty, setSelectedDifficulty] = useState('ALL');
  const [selectedLanguage, setSelectedLanguage] = useState('ALL');
  const [viewMode, setViewMode] = useState('grid');
  const [sortBy, setSortBy] = useState('recent');
  const [showBookmarkedOnly, setShowBookmarkedOnly] = useState(false);

  // Get user's primary language for default filtering
  const primaryLanguageId = user?.publicMetadata?.primaryLanguageId as number || 1;

  const { stories, totalCount, isLoading, isError, mutate } = useStories({
    level: selectedLevel !== 'ALL' ? selectedLevel : undefined,
    difficulty: selectedDifficulty !== 'ALL' ? selectedDifficulty : undefined,
    languageId: selectedLanguage !== 'ALL' ? parseInt(selectedLanguage) : primaryLanguageId,
    limit: 50,
    bookmarked: showBookmarkedOnly
  });

  // Filter and sort stories client-side for additional search
  const filteredStories = useMemo(() => {
    if (!stories) return [];

    let filtered = stories.filter(story => {
      const searchLower = searchTerm.toLowerCase().trim();
      if (!searchLower) return true;

      const matchesSearch =
        story.title.toLowerCase().includes(searchLower) ||
        story.description?.toLowerCase().includes(searchLower) ||
        story.tags.some(tag => tag.toLowerCase().includes(searchLower));

      return matchesSearch;
    });

    // Sort by selected criteria
    if (sortBy === 'recent') {
      filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else if (sortBy === 'difficulty') {
      const diffOrder = { EASY: 0, MEDIUM: 1, HARD: 2 };
      filtered.sort((a, b) => diffOrder[a.difficulty as keyof typeof diffOrder] - diffOrder[b.difficulty as keyof typeof diffOrder]);
    } else if (sortBy === 'popular') {
      // Sort by completion rate and attempts
      filtered.sort((a, b) => {
        const aCompleted = a.userProgress?.completed ? 1 : 0;
        const bCompleted = b.userProgress?.completed ? 1 : 0;
        if (aCompleted !== bCompleted) return bCompleted - aCompleted;
        return (b.userProgress?.attempts || 0) - (a.userProgress?.attempts || 0);
      });
    }

    return filtered;
  }, [stories, searchTerm, sortBy, showBookmarkedOnly]);

  // Handle bookmark toggle
  const handleBookmark = async (storyId: string) => {
    try {
      const story = stories.find(s => s.id === storyId);
      if (!story) return;

      const response = await fetch(`/api/stories/${story.slug}/bookmark`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to toggle bookmark');
      }

      // Revalidate to get updated data
      mutate();
    } catch (error) {
      console.error('Error toggling bookmark:', error);
      // Could add toast notification here
    }
  };

  if (isError) {
    return (
      <div className="min-h-screen bg-[--background] flex items-center justify-center">
        <Alert className="max-w-md">
          <AlertDescription>
            Failed to load stories. Please try again later.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  const languages = [
    { value: 'ALL', label: 'All Languages' },
    { value: '1', label: 'Spanish' },
    { value: '2', label: 'German' },
    { value: '3', label: 'French' },
    { value: '4', label: 'Italian' },
    { value: '5', label: 'Portuguese' }
  ];
  const levels = ['ALL', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  const difficulties = ['ALL', 'EASY', 'MEDIUM', 'HARD'];

  const getLevelColor = (level: string) => {
    const colors = {
      A1: 'bg-[--chart-2] text-[--primary-foreground]',
      A2: 'bg-[--chart-2] text-[--primary-foreground]',
      B1: 'bg-[--chart-1] text-[--primary-foreground]',
      B2: 'bg-[--chart-1] text-[--primary-foreground]',
      C1: 'bg-[--chart-3] text-[--primary-foreground]',
      C2: 'bg-[--chart-3] text-[--primary-foreground]',
    };
    return colors[level as keyof typeof colors] || 'bg-[--muted] text-[--muted-foreground]';
  };

  const getDifficultyColor = (difficulty: string) => {
    const colors = {
      EASY: 'text-[--chart-2]',
      MEDIUM: 'text-[--chart-3]',
      HARD: 'text-[--destructive]',
    };
    return colors[difficulty as keyof typeof colors] || 'text-[--muted-foreground]';
  };

  const LoadingSkeleton = () => (
    <div className="bg-[--card] rounded-xl border border-[--border] p-4 h-full">
      <Skeleton className="h-40 w-full rounded-lg mb-4" />
      <Skeleton className="h-6 w-3/4 mb-2" />
      <Skeleton className="h-4 w-full mb-1" />
      <Skeleton className="h-4 w-2/3 mb-4" />
      <div className="flex gap-2 mb-4">
        <Skeleton className="h-6 w-12" />
        <Skeleton className="h-6 w-16" />
      </div>
      <Skeleton className="h-10 w-full" />
    </div>
  );


  return (
    <div className="min-h-screen bg-[--background]">
      {/* Header */}
      <div className="bg-[--card] border-b border-[--border]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-4xl font-bold text-[--foreground] mb-2">Language Stories</h1>
          <p className="text-[--muted-foreground]">Immerse yourself in engaging stories designed for language learners</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search & Sort Bar */}
        <div className="bg-[--card] rounded-lg shadow-sm p-4 mb-8 border border-[--border]">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 text-[--muted-foreground]" size={20} />
              <input
                type="text"
                placeholder="Search stories, topics, tags..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-[--border] rounded-lg focus:outline-none focus:ring-2 focus:ring-[--ring]"
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded transition ${viewMode === 'grid' ? 'bg-[--accent] text-[--accent-foreground]' : 'text-[--muted-foreground] hover:bg-[--muted]'}`}
              >
                <Grid size={20} />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded transition ${viewMode === 'list' ? 'bg-[--accent] text-[--accent-foreground]' : 'text-[--muted-foreground] hover:bg-[--muted]'}`}
              >
                <List size={20} />
              </button>
              <button
                onClick={() => setShowBookmarkedOnly(!showBookmarkedOnly)}
                className={`p-2 rounded transition ${showBookmarkedOnly ? 'bg-[--primary] text-[--primary-foreground]' : 'text-[--muted-foreground] hover:bg-[--muted]'}`}
                title={showBookmarkedOnly ? 'Show all stories' : 'Show only bookmarked stories'}
              >
                <Bookmark size={20} />
              </button>
            </div>
          </div>

          {/* Filters */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="All Languages" />
              </SelectTrigger>
              <SelectContent>
                {languages.map(lang => (
                  <SelectItem key={lang.value} value={lang.value}>
                    {lang.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <select
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value)}
              className="px-3 py-2 border border-[--border] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[--ring]"
            >
              {levels.map(level => <option key={level} value={level}>{level === 'ALL' ? 'All Levels' : level}</option>)}
            </select>

            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              className="px-3 py-2 border border-[--border] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[--ring] bg-[--background] text-[--foreground]"
            >
              {difficulties.map(diff => <option key={diff} value={diff}>{diff === 'ALL' ? 'All Difficulty' : diff}</option>)}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-2 border border-[--border] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[--ring] bg-[--background] text-[--foreground]"
            >
              <option value="recent">Recent</option>
              <option value="popular">Most Popular</option>
              <option value="difficulty">By Difficulty</option>
            </select>
          </div>
        </div>

        {/* Results Info */}
        <div className="mb-6 flex items-center justify-between">
          <p className="text-[--muted-foreground] font-medium">
            Showing <span className="text-[--primary] font-bold">{filteredStories.length}</span> stories
            {showBookmarkedOnly && <span className="ml-2 text-[--primary]">(bookmarked only)</span>}
          </p>
          <div className="text-sm text-[--muted-foreground]">
            {selectedLanguage !== 'ALL' && `Language: ${selectedLanguage} • `}
            {selectedLevel !== 'ALL' && `Level: ${selectedLevel} • `}
            {selectedDifficulty !== 'ALL' && `Difficulty: ${selectedDifficulty}`}
          </div>
        </div>

        {/* Stories Grid */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-12">
            <LoadingSpinner size="lg" className="mb-4" />
            <p className="text-[--muted-foreground]">Loading stories...</p>
          </div>
        ) : filteredStories.length > 0 ? (
          <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' : 'space-y-4'}>
            {filteredStories.map(story => (
              viewMode === 'grid' ? (
                <StoryCard key={story.id} story={story} onBookmark={handleBookmark} />
              ) : (
                <div key={story.id} className="bg-[--card] rounded-lg shadow-sm hover:shadow-md transition border border-[--border] p-4 flex gap-4">
                  {story.imageUrl && (
                    <img src={story.imageUrl} alt={story.title} className="w-32 h-32 rounded-lg object-cover flex-shrink-0" />
                  )}
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="text-lg font-bold text-[--foreground]">{story.title}</h3>
                        <Badge className={getLevelColor(story.level)}>
                          {story.level}
                        </Badge>
                      </div>
                      <p className="text-sm text-[--muted-foreground] mb-2">{story.description}</p>
                      <div className="flex gap-4 text-sm text-[--muted-foreground]">
                        <span className="flex items-center gap-1"><Clock size={14} />~5m read</span>
                        <span className="flex items-center gap-1"><BookOpen size={14} />{story.vocabLinks?.length || 0} words</span>
                        <span className="flex items-center gap-1"><Award size={14} className={getDifficultyColor(story.difficulty)} />{story.difficulty}</span>
                      </div>
                    </div>
                    <Button asChild className="self-start mt-2">
                      <Link href={`/dashboard/stories/${story.slug}`}>
                        <Play size={16} className="mr-2" />
                        {story.userProgress?.completed ? 'Continue' : 'Start'}
                      </Link>
                    </Button>
                  </div>
                </div>
              )
            ))}
          </div>
        ) : (
          <div className="bg-[--card] rounded-lg shadow-sm p-12 text-center border border-[--border]">
            <BookOpen className="mx-auto mb-4 text-[--muted-foreground]" size={48} />
            <h3 className="text-lg font-semibold text-[--foreground] mb-2">No stories found</h3>
            <p className="text-[--muted-foreground]">Try adjusting your filters or search terms</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default StoriesPage;