// app/api/user/settings/route.ts
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const dbUser = await prisma.user.findUnique({
      where: { clerkId },
      select: {
        id: true,
        name: true,
        displayName: true,
        bio: true,
        location: true,
        imageUrl: true,
        dailyGoal: true,
        age: true,
        learningGoal: true,
        learningStyle: true,
        onboarded: true,
      },
    });

    if (!dbUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({
      profile: {
        name: dbUser.name,
        displayName: dbUser.displayName,
        bio: dbUser.bio,
        location: dbUser.location,
        imageUrl: dbUser.imageUrl,
      },
      learning: {
        dailyGoal: dbUser.dailyGoal,
        age: dbUser.age,
        learningGoal: dbUser.learningGoal,
        learningStyle: dbUser.learningStyle,
        onboarded: dbUser.onboarded,
      },
      notifications: {
        emailNotifications: true,
        pushNotifications: true,
      },
      appearance: {
        theme: "system",
        compactMode: false,
      },
      language: {
        interfaceLanguage: "en",
        showTranslations: true,
      },
    });
  } catch (error) {
    console.error("Error fetching settings:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { section, data } = body;

    const dbUser = await prisma.user.findUnique({
      where: { clerkId },
      select: { id: true },
    });

    if (!dbUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    let updateData: any = {};

    switch (section) {
      case "profile":
        updateData = {
          name: data.name,
          displayName: data.displayName,
          bio: data.bio,
          location: data.location,
          imageUrl: data.imageUrl,
        };
        break;

      case "learning":
        updateData = {
          dailyGoal: parseInt(data.dailyGoal),
          age: data.age ? parseInt(data.age) : null,
          learningGoal: data.learningGoal,
          learningStyle: data.learningStyle,
        };
        break;

      default:
        return NextResponse.json({ error: "Invalid section" }, { status: 400 });
    }

    const updatedUser = await prisma.user.update({
      where: { id: dbUser.id },
      data: updateData,
      select: {
        name: true,
        displayName: true,
        bio: true,
        location: true,
        imageUrl: true,
        dailyGoal: true,
        age: true,
        learningGoal: true,
        learningStyle: true,
      },
    });

    return NextResponse.json({
      success: true,
      data: updatedUser,
    });
  } catch (error) {
    console.error("Error updating settings:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}