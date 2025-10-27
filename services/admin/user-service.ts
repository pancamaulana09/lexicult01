import prisma from '@/lib/prisma'
import { AdminUser, CreateUserInput, PaginatedResponse, PaginationParams } from '@/lib/types/admin'

export class AdminUserService {
  static async getAllUsers(params: PaginationParams = {}): Promise<PaginatedResponse<AdminUser>> {
    const { page = 1, limit = 10, search = '', sortBy = 'createdAt', sortOrder = 'desc' } = params
    
    const skip = (page - 1) * limit
    const where = search ? {
      OR: [
        { email: { contains: search, mode: 'insensitive' } },
        { displayName: { contains: search, mode: 'insensitive' } },
        { name: { contains: search, mode: 'insensitive' } }
      ]
    } : {}

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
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
      }),
      prisma.user.count({ where })
    ])

    return {
      data: users,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    }
  }

  static async getUserById(id: number): Promise<AdminUser | null> {
    return prisma.user.findUnique({
      where: { id },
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
    })
  }

  static async createUser(data: CreateUserInput): Promise<AdminUser> {
    return prisma.user.create({
      data: {
        ...data,
        dailyGoal: data.dailyGoal || 60,
        role: data.role || 'USER'
      },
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
    })
  }

  static async updateUser(id: number, data: Partial<CreateUserInput>): Promise<AdminUser> {
    return prisma.user.update({
      where: { id },
      data,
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
    })
  }

  static async deleteUser(id: number): Promise<AdminUser> {
    // Check for related records before deletion
    const relatedRecords = await prisma.$transaction([
      prisma.userLanguage.count({ where: { userId: id } }),
      prisma.grammarProgress.count({ where: { userId: id } }),
      prisma.vocabProgress.count({ where: { userId: id } }),
      prisma.post.count({ where: { userId: id } })
    ])

    const [userLanguages, grammarProgress, vocabProgress, posts] = relatedRecords
    
    if (userLanguages > 0 || grammarProgress > 0 || vocabProgress > 0 || posts > 0) {
      throw new Error('Cannot delete user with related records. Please delete related records first.')
    }

    return prisma.user.delete({
      where: { id },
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
    })
  }
}