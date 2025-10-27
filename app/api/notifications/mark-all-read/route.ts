// app/api/notifications/mark-all-read/route.ts
import { currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { wsManager } from "@/lib/websocket";

export async function PATCH() {
  try {
    const user = await currentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const dbUser = await prisma.user.findUnique({
      where: { clerkId: user.id },
      select: { id: true },
    });

    if (!dbUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const result = await prisma.notification.updateMany({
      where: {
        userId: dbUser.id,
        read: false,
      },
      data: { read: true },
    });

    // Send real-time update to mark all notifications as read
    wsManager.sendNotification(dbUser.id, 'ALL_NOTIFICATIONS_READ', {
      updatedCount: result.count,
      read: true,
    });

    return NextResponse.json({
      success: true,
      updatedCount: result.count,
    });
  } catch (error) {
    // console.loglogloglogerror("Error marking all notifications as read:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
