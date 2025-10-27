import { verifyWebhook } from "@clerk/nextjs/webhooks";
import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const evt = await verifyWebhook(req);
    const { id, email_addresses, first_name, last_name, image_url, username } = evt.data;
    const eventType = evt.type;

    // console.logloglogloglog(`📩 Clerk Webhook: ${eventType} for ${id}`);

    const email = email_addresses?.[0]?.email_address || "";
    const name = [first_name, last_name].filter(Boolean).join(" ") || null;

    switch (eventType) {
      case "user.created":
        await prisma.user.upsert({
          where: { clerkId: id },
          create: {
            clerkId: id,
            email,
            name,
            imageUrl: image_url || null,
            displayName: username || name || "",
          },
          update: {
            email,
            name,
            imageUrl: image_url || null,
            displayName: username || name || "",
          },
        });
        break;

      case "user.updated":
        await prisma.user.update({
          where: { clerkId: id },
          data: {
            email,
            name,
            imageUrl: image_url || null,
            displayName: username || name || "",
          },
        });
        break;

      case "user.deleted":
        await prisma.user.delete({
          where: { clerkId: id },
        });
        break;

      default:
        // console.logloglogloglog(`⚠️ Unhandled Clerk event: ${eventType}`);
    }

    return new Response("Webhook processed", { status: 200 });
  } catch (err) {
    // console.loglogloglogerror("❌ Webhook error:", err);
    return new Response("Error verifying webhook", { status: 400 });
  }
}
