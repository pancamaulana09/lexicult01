// app/api/user/sync/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@clerk/nextjs/server";
import { clerkClient } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";

export async function POST(request: NextRequest) {
  const { userId: clerkId } = getAuth(request);

  if (!clerkId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // Get user data from Clerk
    const clerkUser = await clerkClient.users.getUser(clerkId);

    if (!clerkUser) {
      return NextResponse.json({ error: "User not found in Clerk" }, { status: 404 });
    }

    // Check if user exists in our database
    let user = await prisma.user.findUnique({
      where: { clerkId },
    });

    if (!user) {
      // Create user in our database
      const email = clerkUser.emailAddresses[0]?.emailAddress;
      const name = clerkUser.firstName && clerkUser.lastName
        ? `${clerkUser.firstName} ${clerkUser.lastName}`
        : clerkUser.firstName || clerkUser.lastName || 'User';

      // Generate unique display name
      let displayName = clerkUser.username || name.replace(/\s+/g, '').toLowerCase();
      let counter = 1;
      while (await prisma.user.findUnique({ where: { displayName } })) {
        displayName = `${clerkUser.username || name.replace(/\s+/g, '').toLowerCase()}${counter}`;
        counter++;
      }

      user = await prisma.user.create({
        data: {
          clerkId,
          email: email || `${clerkId}@clerk.local`,
          name,
          imageUrl: clerkUser.imageUrl,
          displayName,
        },
      });
    }

    return NextResponse.json({ user });
  } catch (error) {
    console.error("❌ Error syncing user:", error);
    return NextResponse.json({ error: "Failed to sync user" }, { status: 500 });
  }
}