// app/api/quiz/[id]/route.ts
import { NextResponse } from 'next/server';
import { getQuizData } from '@/services/quizService';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const quizData = await getQuizData(params.id);

    return NextResponse.json(quizData);
  } catch (error) {
    console.error('[QUIZ_GET_ERROR]', error);

    if (error instanceof Error) {
      if (error.message === 'Unauthorized') {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
      if (error.message === 'Quiz not found') {
        return NextResponse.json({ error: 'Quiz not found' }, { status: 404 });
      }
    }

    return NextResponse.json(
      { error: 'Failed to fetch quiz' },
      { status: 500 }
    );
  }
}