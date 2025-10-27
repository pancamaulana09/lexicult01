// app/api/users/search/route.ts
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { z } from 'zod';

const SearchQuerySchema = z.object({
  query: z.string().min(1).max(100),
  limit: z.string().optional().transform(val => val ? parseInt(val) : 10),
});

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('query');
    const limit = searchParams.get('limit');

    const validatedData = SearchQuerySchema.parse({
      query,
      limit: limit || undefined,
    });

    if (validatedData.query.length < 2) {
      return NextResponse.json({ users: [] });
    }

    const users = await prisma.user.findMany({
      where: {
        OR: [
          {
            displayName: {
              contains: validatedData.query,
              mode: 'insensitive',
            },
          },
          {
            name: {
              contains: validatedData.query,
              mode: 'insensitive',
            },
          },
        ],
      },
      select: {
        id: true,
        displayName: true,
        name: true,
        imageUrl: true,
        bio: true,
        totalXp: true,
        languages: {
          select: {
            level: true,
            language: {
              select: {
                code: true,
                name: true,
              },
            },
          },
          take: 3,
        },
      },
      take: Math.min(validatedData.limit || 10, 20), // Max 20 results
      orderBy: {
        totalXp: 'desc', // Sort by XP for relevance
      },
    });

    return NextResponse.json({ users });
  } catch (error) {
    // console.loglogloglogerror('User search API error:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}