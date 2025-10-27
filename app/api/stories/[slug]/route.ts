import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { PrismaClient } from '@/lib/generated/prisma';

const prisma = new PrismaClient();
import { Story } from '@/types/story';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { userId: clerkId } = await auth();
    let userId: number | null = null;

    // If user is authenticated, get their database ID
    if (clerkId) {
      const dbUser = await prisma.user.findUnique({
        where: { clerkId },
        select: { id: true }
      });
      userId = dbUser?.id || null;
    }

    const { slug } = await params;

    // Get story with full details
    const story = await prisma.story.findUnique({
      where: { slug },
      include: {
        language: {
          select: {
            id: true,
            code: true,
            name: true
          }
        },
        progress: userId ? {
          where: { userId },
          select: {
            id: true,
            completed: true,
            attempts: true,
            score: true,
            xpEarned: true,
            correctCount: true,
            incorrectCount: true,
            completedAt: true,
            updatedAt: true
          }
        } : false,
        bookmarks: userId ? {
          where: { userId },
          select: {
            id: true,
            bookmarkPosition: true,
            audioTime: true,
            createdAt: true,
            updatedAt: true
          }
        } : false,
        vocabLinks: {
          include: {
            vocab: {
              select: {
                id: true,
                slug: true,
                term: true,
                translation: true,
                phonetic: true,
                partOfSpeech: true,
                definition: true,
                level: true,
                difficulty: true
              }
            }
          },
          orderBy: { vocab: { term: 'asc' } }
        },
        grammarLinks: {
          include: {
            grammar: {
              select: {
                id: true,
                slug: true,
                title: true,
                shortDesc: true,
                level: true,
                difficulty: true
              }
            },
            question: {
              select: {
                id: true,
                question: true,
                answer: true,
                explanation: true
              }
            }
          },
          orderBy: { grammar: { title: 'asc' } }
        },
        quizzes: {
          select: {
            id: true,
            question: true,
            options: true,
            answer: true,
            explanation: true,
            difficulty: true
          },
          orderBy: { createdAt: 'asc' }
        },
        _count: {
          select: {
            bookmarks: true
          }
        }
      }
    });

    if (!story) {
      return NextResponse.json({ error: 'Story not found' }, { status: 404 });
    }

    // Transform data to match Story interface
    const transformedStory: Story = {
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
      userProgress: userId && story.progress && story.progress[0] ? {
        id: story.progress[0].id,
        userId,
        storyId: story.id,
        completed: story.progress[0].completed,
        attempts: story.progress[0].attempts,
        score: story.progress[0].score,
        xpEarned: story.progress[0].xpEarned,
        correctCount: story.progress[0].correctCount,
        incorrectCount: story.progress[0].incorrectCount,
        completedAt: story.progress[0].completedAt || undefined,
        updatedAt: story.progress[0].updatedAt
      } : undefined,
      vocabLinks: story.vocabLinks.map((link: any) => ({
        id: link.id,
        storyId: link.storyId,
        vocabId: link.vocabId,
        vocab: link.vocab
      })),
      grammarLinks: story.grammarLinks.map((link: any) => ({
        id: link.id,
        storyId: link.storyId,
        grammarId: link.grammarId,
        grammar: link.grammar
      })),
      quizzes: story.quizzes.map((quiz: any) => ({
        id: quiz.id,
        storyId: story.id,
        question: quiz.question,
        options: quiz.options,
        answer: quiz.answer,
        explanation: quiz.explanation || undefined,
        difficulty: quiz.difficulty || undefined,
        createdAt: quiz.createdAt
      }))
    };

    return NextResponse.json(transformedStory);

  } catch (error) {
    console.error('Error fetching story:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}