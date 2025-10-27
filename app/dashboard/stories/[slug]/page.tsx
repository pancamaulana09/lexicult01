import React from 'react';
import { notFound } from 'next/navigation';
import StoryDetailClient from '@/components/stories/StoryDetailClient';
import StoryError from '@/components/stories/StoryError';

interface StoryDetailPageProps {
  params: Promise<{
    slug: string;
  }>;
}

const StoryDetailPage = async ({ params }: StoryDetailPageProps) => {
  const { slug } = await params;

  // Validate slug format
  if (!slug || typeof slug !== 'string' || slug.length === 0) {
    notFound();
  }

  try {
    // Fetch story data on server side
    const response = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/stories/${slug}`, {
      cache: 'no-store',
      headers: {
        // Don't pass auth headers for server-side fetch - let API handle auth
      }
    });

    if (!response.ok) {
      if (response.status === 404) {
        notFound();
      }
      throw new Error(`Failed to fetch story: ${response.status}`);
    }

    const story = await response.json();

    // Validate story data
    if (!story || !story.id) {
      notFound();
    }

    const storyData = {
      id: story.id,
      slug: story.slug,
      title: story.title,
      description: story.description || '',
      level: story.level,
      difficulty: story.difficulty,
      language: story.language?.name || 'Unknown',
      readingTime: Math.max(1, Math.ceil((story.content?.length || 0) / 200)), // Estimate reading time
      completionRate: story.userProgress ? Math.round((story.userProgress.score / 100) * 100) : 0,
      vocabCount: story.vocabLinks?.length || 0,
      grammarCount: story.grammarLinks?.length || 0,
      quizCount: story.quizzes?.length || 0,
      imageUrl: story.imageUrl || 'https://images.unsplash.com/photo-1550340579-dab511150bca?w=1200&h=600&fit=crop',
      stats: {
        views: story.stats?.views || 0,
        likes: story.stats?.likes || 0,
        bookmarks: story.stats?.bookmarks || 0
      },
    };

    const linkedVocabulary = story.vocabLinks?.map((link: any) => ({
      id: link.vocab.id,
      term: link.vocab.term,
      translation: link.vocab.translation,
      partOfSpeech: link.vocab.partOfSpeech || 'unknown',
      level: link.vocab.level,
    })) || [];

    const linkedGrammar = story.grammarLinks?.map((link: any) => ({
      id: link.grammar.id,
      title: link.grammar.title,
      level: link.grammar.level,
    })) || [];

    const storyQuizzes = story.quizzes?.map((quiz: any) => ({
      id: quiz.id,
      question: quiz.question,
      options: quiz.options,
      answer: quiz.answer,
      difficulty: quiz.difficulty || 'EASY',
    })) || [];

    const comments: any[] = []; // Comments not implemented yet in the API

    return (
      <StoryDetailClient
        story={story}
        storyData={storyData}
        linkedVocabulary={linkedVocabulary}
        linkedGrammar={linkedGrammar}
        storyQuizzes={storyQuizzes}
        comments={comments}
      />
    );
  } catch (error) {
    console.error('Error loading story:', error);
    // Return a proper error page instead of throwing
    return (
      <StoryError
        onRetry={() => window.location.reload()}
        error={error instanceof Error ? error.message : 'Unknown error occurred'}
      />
    );
  }
};

export default StoryDetailPage;