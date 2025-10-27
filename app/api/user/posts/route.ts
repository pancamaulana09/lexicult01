// app/api/posts/route.ts
import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import prisma from '@/lib/prisma';

interface PostCreateRequest {
  content: string;
  tags?: string[];
  language?: string | null;
}

// GET /api/posts - Fetch posts with optional tag filter and pagination
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const tag = searchParams.get('tag') || undefined;
  const cursor = searchParams.get('cursor') || undefined;
  const limit = Math.min(parseInt(searchParams.get('limit') || '10', 10), 50); // Max 50

  try {
    const posts = await prisma.post.findMany({
      where: tag ? { tags: { has: tag } } : {},
      orderBy: { createdAt: 'desc' },
      take: limit + 1,
      cursor: cursor ? { id: cursor } : undefined,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            displayName: true,
            imageUrl: true,
          },
        },
        likes: { select: { userId: true } },
        _count: { select: { likes: true, comments: true } },
      },
    });

    const hasNextPage = posts.length > limit;
    const slicedPosts = hasNextPage ? posts.slice(0, limit) : posts;
    const nextCursor = hasNextPage ? slicedPosts[slicedPosts.length - 1].id : null;

    return NextResponse.json({ posts: slicedPosts, nextCursor, hasNextPage });
  } catch (error) {
    // console.loglogerror('GET /api/posts error:', error);
    return NextResponse.json({ error: 'Failed to fetch posts' }, { status: 500 });
  }
}

// POST /api/posts - Create a new post
export async function POST(request: Request) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body: PostCreateRequest = await request.json();

    if (!body.content?.trim()) {
      return NextResponse.json({ error: 'Content cannot be empty' }, { status: 400 });
    }

    if (body.content.length > 500) {
      return NextResponse.json({ error: 'Content too long (max 500 characters)' }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
      select: { id: true },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const newPost = await prisma.post.create({
      data: {
        content: body.content.trim(),
        tags: Array.isArray(body.tags) ? body.tags.filter(tag => tag.trim()) : [],
        language: body.language || null,
        userId: user.id,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            displayName: true,
            imageUrl: true,
          },
        },
        likes: { select: { userId: true } },
        _count: { select: { likes: true, comments: true } },
      },
    });

    return NextResponse.json(newPost, { status: 201 });
  } catch (error) {
    // console.loglogerror('POST /api/posts error:', error);
    return NextResponse.json({ error: 'Failed to create post' }, { status: 500 });
  }
}
