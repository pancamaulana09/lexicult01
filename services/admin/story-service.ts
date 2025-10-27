import prisma from '@/lib/prisma'
import { AdminStory, CreateStoryInput, PaginatedResponse, PaginationParams } from '@/lib/types/admin'

export class AdminStoryService {
  static async getAllStories(params: PaginationParams = {}): Promise<PaginatedResponse<AdminStory>> {
    const { page = 1, limit = 10, search = '', sortBy = 'createdAt', sortOrder = 'desc', languageId } = params
    
    const skip = (page - 1) * limit
    const where: any = {}

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { tags: { hasSome: [search] } }
      ]
    }

    if (languageId) {
      where.languageId = parseInt(languageId as string)
    }

    const [stories, total] = await Promise.all([
      prisma.story.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: {
          language: {
            select: {
              id: true,
              code: true,
              name: true,
              createdAt: true,
              updatedAt: true
            }
          }
        }
      }),
      prisma.story.count({ where })
    ])

    return {
      data: stories,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    }
  }

  static async getStoryById(id: string): Promise<AdminStory | null> {
    return prisma.story.findUnique({
      where: { id },
      include: {
        language: {
          select: {
            id: true,
            code: true,
            name: true,
            createdAt: true,
            updatedAt: true
          }
        }
      }
    })
  }

  static async getStoryBySlug(slug: string): Promise<AdminStory | null> {
    return prisma.story.findUnique({
      where: { slug },
      include: {
        language: {
          select: {
            id: true,
            code: true,
            name: true,
            createdAt: true,
            updatedAt: true
          }
        }
      }
    })
  }

  static async createStory(data: CreateStoryInput): Promise<AdminStory> {
    return prisma.story.create({
      data: {
        ...data,
        tags: data.tags || []
      },
      include: {
        language: {
          select: {
            id: true,
            code: true,
            name: true,
            createdAt: true,
            updatedAt: true
          }
        }
      }
    })
  }

  static async updateStory(id: string, data: Partial<CreateStoryInput>): Promise<AdminStory> {
    return prisma.story.update({
      where: { id },
      data: {
        ...data,
        tags: data.tags || undefined
      },
      include: {
        language: {
          select: {
            id: true,
            code: true,
            name: true,
            createdAt: true,
            updatedAt: true
          }
        }
      }
    })
  }

  static async deleteStory(id: string): Promise<AdminStory> {
    // Check for related records
    const relatedRecords = await prisma.$transaction([
      prisma.storyQuiz.count({ where: { storyId: id } }),
      prisma.storyProgress.count({ where: { storyId: id } }),
      prisma.storyVocabLink.count({ where: { storyId: id } }),
      prisma.storyGrammarLink.count({ where: { storyId: id } })
    ])

    const [quizzes, progress, vocabLinks, grammarLinks] = relatedRecords
    
    if (quizzes > 0 || progress > 0 || vocabLinks > 0 || grammarLinks > 0) {
      // Delete related records first
      await prisma.$transaction([
        prisma.storyAttemptLog.deleteMany({ where: { storyQuiz: { storyId: id } } }),
        prisma.storyQuiz.deleteMany({ where: { storyId: id } }),
        prisma.storyProgress.deleteMany({ where: { storyId: id } }),
        prisma.storyVocabLink.deleteMany({ where: { storyId: id } }),
        prisma.storyGrammarLink.deleteMany({ where: { storyId: id } })
      ])
    }

    return prisma.story.delete({
      where: { id },
      include: {
        language: {
          select: {
            id: true,
            code: true,
            name: true,
            createdAt: true,
            updatedAt: true
          }
        }
      }
    })
  }
}