import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import prisma from '@/lib/prisma';
import { z } from 'zod';

const CommentSchema = z.object({
  content: z.string().min(1, "Comment cannot be empty").max(280, "Comment too long"),
});

// GET /api/user/posts/[id]/comments
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const comments = await prisma.postComment.findMany({
      where: { postId: awaitedParams.id },
      orderBy: { createdAt: 'asc' },
      include: {
        user: { select: { id: true, name: true, displayName: true, imageUrl: true } },
      },
    });
    return NextResponse.json(comments);
  } catch (error) {
    // console.loglogloglogerror('GET comments error:', error);
    return NextResponse.json({ error: 'Failed to fetch comments' }, { status: 500 });
  }
}

// POST /api/user/posts/[id]/comments
export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    const validatedData = CommentSchema.parse(body);

    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
      select: { id: true },
    });
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    const postExists = await prisma.post.findUnique({
      where: { id: awaitedParams.id },
      select: { id: true },
    });
    if (!postExists) return NextResponse.json({ error: 'Post not found' }, { status: 404 });

    const newComment = await prisma.postComment.create({
      data: {
        content: validatedData.content.trim(),
        postId: awaitedParams.id,
        userId: user.id,
      },
      include: {
        user: { select: { id: true, name: true, displayName: true, imageUrl: true } },
      },
    });

    return NextResponse.json(newComment, { status: 201 });
  } catch (error) {
    // console.loglogloglogerror('POST comment error:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: 'Failed to add comment' }, { status: 500 });
  }
}
