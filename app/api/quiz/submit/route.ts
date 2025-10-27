// app/api/quiz/submit/route.ts
import { NextResponse } from 'next/server';
import { submitQuizAnswer, completeQuizAttempt } from '@/services/quizService';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action, ...data } = body;

    if (action === 'answer') {
      // Submit individual answer
      const result = await submitQuizAnswer(data);
      return NextResponse.json(result);
    } else if (action === 'complete') {
      // Complete entire quiz
      const result = await completeQuizAttempt(data);
      return NextResponse.json(result);
    } else {
      return NextResponse.json(
        { error: 'Invalid action' },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('[QUIZ_SUBMIT_ERROR]', error);

    if (error instanceof Error) {
      if (error.message === 'Unauthorized') {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
      if (error.message === 'Question not found' || error.message === 'Quiz not found') {
        return NextResponse.json({ error: error.message }, { status: 404 });
      }
    }

    return NextResponse.json(
      { error: 'Failed to submit quiz data' },
      { status: 500 }
    );
  }
}