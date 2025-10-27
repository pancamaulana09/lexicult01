// lib/auth.ts
import { auth } from '@clerk/nextjs/server';
import prisma from './prisma';
import { getAuth } from "@clerk/nextjs/server";

import { NextRequest } from "next/server";


export async function getCurrentUser() {
  const { userId } = await auth();
  if (!userId) return null;

  try {
    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
    });
    return user;
  } catch (error) {
    console.error('Error fetching current user:', error);
    return null;
  }
}

export async function requireAdmin(request?: Request | NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) return false;

    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
      select: { role: true },
    });

    return user?.role === "ADMIN";
  } catch (error) {
    // console.error('Admin check failed:', error);
    return false;
  }
}