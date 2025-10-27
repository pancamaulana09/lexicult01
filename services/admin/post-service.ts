import prisma from '@/lib/prisma'
import { AdminPost, CreatePostInput, PaginatedResponse, PaginationParams } from '@/lib/types/admin'

export class AdminPostService {
  static async getAllPosts(params: PaginationParams = {}): Promise<PaginatedResponse<AdminPost>> {
    const { page = 1, limit = 10, search = '', sortBy = 'createdAt', sortOrder = 'desc', userId } = params
    
    const skip = (page - 1) * limit
    const where: any = {}

    if (search) {
      where.OR = [
        { content: { contains: search, mode: 'insensitive' } },
        { tags: { hasSome: [search] } },
        { language: { contains: search, mode: 'insensitive' } }
      ]
    }

    if (userId) {
      where.userId = parseInt(userId as string)
    }

    const [posts, total] = await Promise.all([
      prisma.post.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: {
          user: {
            select: {
              id: true,
              clerkId: true,
              email: true,
              name: true,
              imageUrl: true,
              displayName: true,
              bio: true,
              location: true,
              dailyGoal: true,
              totalXp: true,
              totalStreak: true,
              longestStreak: true,
              studyTime: true,
              createdAt: true,
              updatedAt: true,
              role: true,
              age: true,
              learningGoal: true,
              learningStyle: true,
              onboarded: true,
              onboardingCompletedAt: true
            }
          }
        }
      }),
      prisma.post.count({ where })
    ])

    return {
      data: posts,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    }
  }

  static async getPostById(id: string): Promise<AdminPost | null> {
    return prisma.post.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            clerkId: true,
            email: true,
            name: true,
            imageUrl: true,
            displayName: true,
            bio: true,
            location: true,
            dailyGoal: true,
            totalXp: true,
            totalStreak: true,
            longestStreak: true,
            studyTime: true,
            createdAt: true,
            updatedAt: true,
            role: true,
            age: true,
            learningGoal: true,
            learningStyle: true,
            onboarded: true,
            onboardingCompletedAt: true
          }
        }
      }
    })
  }

  static async createPost(data: CreatePostInput): Promise<AdminPost> {
    return prisma.post.create({
      data: {
        ...data,
        tags: data.tags || []
      },
      include: {
        user: {
          select: {
            id: true,
            clerkId: true,
            email: true,
            name: true,
            imageUrl: true,
            displayName: true,
            bio: true,
            location: true,
            dailyGoal: true,
            totalXp: true,
            totalStreak: true,
            longestStreak: true,
            studyTime: true,
            createdAt: true,
            updatedAt: true,
            role: true,
            age: true,
            learningGoal: true,
            learningStyle: true,
            onboarded: true,
            onboardingCompletedAt: true
          }
        }
      }
    })
  }

  static async updatePost(id: string, data: Partial<CreatePostInput>): Promise<AdminPost> {
    return prisma.post.update({
      where: { id },
      data: {
        ...data,
        tags: data.tags || undefined
      },
      include: {
        user: {
          select: {
            id: true,
            clerkId: true,
            email: true,
            name: true,
            imageUrl: true,
            displayName: true,
            bio: true,
            location: true,
            dailyGoal: true,
            totalXp: true,
            totalStreak: true,
            longestStreak: true,
            studyTime: true,
            createdAt: true,
            updatedAt: true,
            role: true,
            age: true,
            learningGoal: true,
            learningStyle: true,
            onboarded: true,
            onboardingCompletedAt: true
          }
        }
      }
    })
  }

  static async deletePost(id: string): Promise<AdminPost> {
    // Check for related records
    const relatedRecords = await prisma.$transaction([
      prisma.postLike.count({ where: { postId: id } }),
      prisma.postComment.count({ where: { postId: id } })
    ])

    const [likes, comments] = relatedRecords
    
    if (likes > 0 || comments > 0) {
      // Delete related records first
      await prisma.$transaction([
        prisma.postLike.deleteMany({ where: { postId: id } }),
        prisma.postComment.deleteMany({ where: { postId: id } })
      ])
    }

    return prisma.post.delete({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            clerkId: true,
            email: true,
            name: true,
            imageUrl: true,
            displayName: true,
            bio: true,
            location: true,
            dailyGoal: true,
            totalXp: true,
            totalStreak: true,
            longestStreak: true,
            studyTime: true,
            createdAt: true,
            updatedAt: true,
            role: true,
            age: true,
            learningGoal: true,
            learningStyle: true,
            onboarded: true,
            onboardingCompletedAt: true
          }
        }
      }
    })
  }
}