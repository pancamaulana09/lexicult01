import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { PrismaClient } from '@/lib/generated/prisma';
import { Story } from '@/types/story';

const prisma = new PrismaClient();

export async function GET(request: NextRequest) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user from database
    const dbUser = await prisma.user.findUnique({
      where: { clerkId },
      select: { id: true }
    });

    if (!dbUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const userId = dbUser.id;

    const { searchParams } = new URL(request.url);
    const level = searchParams.get('level');
    const difficulty = searchParams.get('difficulty');
    const languageIdParam = searchParams.get('languageId');
    const search = searchParams.get('search');
    const bookmarked = searchParams.get('bookmarked');

    // Parse and validate limit and offset
    const limitParam = searchParams.get('limit');
    const offsetParam = searchParams.get('offset');

    const limit = limitParam ? Math.min(Math.max(parseInt(limitParam), 1), 100) : 20;
    const offset = offsetParam ? Math.max(parseInt(offsetParam), 0) : 0;

    // Validate limit and offset are valid numbers
    if (isNaN(limit) || isNaN(offset)) {
      return NextResponse.json({ error: 'Invalid limit or offset parameter' }, { status: 400 });
    }

    // Build where clause
    const where: any = {};

    if (level && level !== 'ALL') {
      // Validate level is a valid CEFR level
      const validLevels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
      if (!validLevels.includes(level)) {
        return NextResponse.json({ error: 'Invalid level parameter' }, { status: 400 });
      }
      where.level = level;
    }

    if (difficulty && difficulty !== 'ALL') {
      // Validate difficulty is valid
      const validDifficulties = ['EASY', 'MEDIUM', 'HARD'];
      if (!validDifficulties.includes(difficulty)) {
        return NextResponse.json({ error: 'Invalid difficulty parameter' }, { status: 400 });
      }
      where.difficulty = difficulty;
    }

    if (languageIdParam) {
      const languageId = parseInt(languageIdParam);
      if (isNaN(languageId) || languageId <= 0) {
        return NextResponse.json({ error: 'Invalid languageId parameter' }, { status: 400 });
      }
      where.languageId = languageId;
    }

    if (search && search.trim()) {
      const searchTerm = search.trim();
      where.OR = [
        { title: { contains: searchTerm, mode: 'insensitive' } },
        { description: { contains: searchTerm, mode: 'insensitive' } },
        { tags: { hasSome: [searchTerm] } },
        { content: { contains: searchTerm, mode: 'insensitive' } }
      ];
    }

    if (bookmarked === 'true') {
      where.bookmarks = {
        some: {
          userId
        }
      };
    }

    // Get stories with user progress
    const stories = await prisma.story.findMany({
      where,
      skip: offset,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        language: {
          select: {
            id: true,
            code: true,
            name: true
          }
        },
        progress: {
          where: { userId },
          select: {
            id: true,
            completed: true,
            score: true,
            xpEarned: true,
            completedAt: true
          }
        },
        bookmarks: {
          where: { userId },
          select: {
            id: true,
            bookmarkPosition: true,
            audioTime: true
          }
        },
        _count: {
          select: {
            vocabLinks: true,
            grammarLinks: true,
            quizzes: true
          }
        }
      }
    });

    // Get total count
    const totalCount = await prisma.story.count({ where });

    // Transform data to match Story interface
    const transformedStories: Story[] = stories.map((story: any) => ({
      id: story.id,
      slug: story.slug,
      title: story.title,
      description: story.description || undefined,
      content: story.content,
      translation: story.translation || undefined,
      level: story.level,
      difficulty: story.difficulty,
      tags: story.tags,
      languageId: story.languageId,
      audioUrl: story.audioUrl || undefined,
      imageUrl: story.imageUrl || undefined,
      createdAt: story.createdAt,
      updatedAt: story.updatedAt,
      userProgress: story.progress[0] ? {
        id: story.progress[0].id,
        userId,
        storyId: story.id,
        completed: story.progress[0].completed,
        attempts: 0, // Will be calculated separately if needed
        score: story.progress[0].score,
        xpEarned: story.progress[0].xpEarned,
        correctCount: 0,
        incorrectCount: 0,
        completedAt: story.progress[0].completedAt || undefined,
        updatedAt: new Date()
      } : undefined,
      vocabLinks: [], // Will be populated if needed
      grammarLinks: [], // Will be populated if needed
      quizzes: [], // Will be populated if needed
      isBookmarked: story.bookmarks.length > 0
    }));

    return NextResponse.json({
      stories: transformedStories,
      totalCount
    });

  } catch (error) {
    console.error('Error fetching stories:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}