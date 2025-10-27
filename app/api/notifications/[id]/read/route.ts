// app/api/notifications/[id]/read/route.ts
import { currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { wsManager } from "@/lib/websocket";

export async function PATCH(
  _request: Request,
  { params }: { params: { id: string } }
) {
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

    // Update notification if it belongs to the user
    const updated = await prisma.notification.updateMany({
      where: {
        id: params.id,
        userId: dbUser.id,
        read: false,
      },
      data: { read: true },
    });

    if (updated.count === 0) {
      return NextResponse.json({ error: "Notification not found" }, { status: 404 });
    }

    // Send real-time update to mark notification as read
    wsManager.sendNotification(dbUser.id, 'NOTIFICATION_READ', {
      notificationId: params.id,
      read: true,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    // console.loglogloglogerror("Error marking notification as read:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
