// app/api/onboarding/complete/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { clerkAuth } from '@clerk/nextjs/server';
import { onboardingSchema } from '@/lib/schemas/onboardingSchema';
import { OnboardingService } from '@/lib/services/onboardingService';

export async function POST(req: NextRequest) {
  const { userId } = clerkAuth(req);
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = onboardingSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid data', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    await OnboardingService.completeOnboarding(userId, parsed.data);

    return NextResponse.json(
      { success: true, redirect: '/dashboard' },
      { status: 200 }
    );
  } catch (error: any) {
    // console.loglogloglogerror('Onboarding error:', error);
    return NextResponse.json(
      { error: 'Failed to save onboarding data' },
      { status: 500 }
    );
  }
}