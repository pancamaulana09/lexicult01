// app/practice/api/route.ts
import { NextResponse } from 'next/server';
import { currentUser } from '@clerk/nextjs/server';
import { getPracticeData } from '@/services/practiceService';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const user = await currentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const dbUser = await prisma.user.findUnique({
      where: { clerkId: user.id },
    });

    if (!dbUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const practiceData = await getPracticeData(dbUser.id);

    return NextResponse.json(practiceData, { status: 200 });
  } catch (error) {
    console.error('[PRACTICE_API_ERROR]', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}

// Performance / caching options
export const dynamic = 'force-dynamic';
export const revalidate = 0;
