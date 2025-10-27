// app/api/user/[username]/route.ts
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ username: string }> }
) {
  try {
    const { username } = await params;

    // Get user by displayName (username)
    const user = await prisma.user.findUnique({
      where: { displayName: username },
      include: {
        languages: {
          include: {
            language: true,
          },
        },
        posts: {
          include: {
            _count: {
              select: {
                likes: true,
                comments: true,
              },
            },
          },
          orderBy: { createdAt: "desc" },
          take: 10,
        },
        followers: {
          include: {
            follower: {
              select: {
                id: true,
                displayName: true,
                imageUrl: true,
              },
            },
          },
        },
        following: {
          include: {
            following: {
              select: {
                id: true,
                displayName: true,
                imageUrl: true,
              },
            },
          },
        },
        _count: {
          select: {
            followers: true,
            following: true,
            posts: true,
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Transform the data to match the expected format
    const transformedUser = {
      id: user.id.toString(),
      name: user.name || user.displayName,
      username: user.displayName,
      email: user.email,
      bio: user.bio || "",
      location: user.location || "",
      website: "",
      joinedDate: user.createdAt.toISOString().split('T')[0],
      avatar: user.imageUrl || "/placeholder-avatar.jpg",
      coverImage: "/placeholder-cover.jpg",
      followers: user._count.followers,
      following: user._count.following,
      posts: user._count.posts,
      isFollowing: false, // This would need to be calculated based on current user
      isCurrentUser: false, // This would need to be calculated based on current user
      languages: user.languages.map(ul => ({
        id: ul.languageId,
        name: ul.language.name,
        code: ul.language.code,
        level: ul.level,
        xp: ul.xp,
      })),
      recentPosts: user.posts.map(post => ({
        id: post.id,
        title: post.content.substring(0, 50) + (post.content.length > 50 ? "..." : ""),
        content: post.content,
        date: post.createdAt.toISOString(),
        likes: post._count.likes,
        comments: post._count.comments,
        views: 0, // Not tracked in current schema
        tags: post.tags,
      })),
    };

    return NextResponse.json(transformedUser);
  } catch (error) {
    console.error("❌ Error fetching user:", error);
    return NextResponse.json({ error: "Failed to fetch user" }, { status: 500 });
  }
}
