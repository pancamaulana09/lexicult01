import prisma from '@/lib/prisma'
import { AdminGrammarTopic, CreateGrammarTopicInput, PaginatedResponse, PaginationParams } from '@/lib/types/admin'

export class AdminGrammarService {
  static async getAllGrammarTopics(params: PaginationParams = {}): Promise<PaginatedResponse<AdminGrammarTopic>> {
    const { page = 1, limit = 10, search = '', sortBy = 'createdAt', sortOrder = 'desc', languageId } = params
    
    const skip = (page - 1) * limit
    const where: any = {}

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { shortDesc: { contains: search, mode: 'insensitive' } },
        { tags: { hasSome: [search] } },
        { category: { contains: search, mode: 'insensitive' } }
      ]
    }

    if (languageId) {
      where.languageId = parseInt(languageId as string)
    }

    const [grammarTopics, total] = await Promise.all([
      prisma.grammarTopic.findMany({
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
      prisma.grammarTopic.count({ where })
    ])

    return {
      data: grammarTopics,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    }
  }

  static async getGrammarTopicById(id: string): Promise<AdminGrammarTopic | null> {
    return prisma.grammarTopic.findUnique({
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

  static async createGrammarTopic(data: CreateGrammarTopicInput): Promise<AdminGrammarTopic> {
    return prisma.grammarTopic.create({
      data: {
        ...data,
        tags: data.tags || [],
        relatedTopics: data.relatedTopics || []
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

  static async updateGrammarTopic(id: string, data: Partial<CreateGrammarTopicInput>): Promise<AdminGrammarTopic> {
    return prisma.grammarTopic.update({
      where: { id },
      data: {
        ...data,
        tags: data.tags || undefined,
        relatedTopics: data.relatedTopics || undefined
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

  static async deleteGrammarTopic(id: string): Promise<AdminGrammarTopic> {
    // Check for related records
    const relatedRecords = await prisma.$transaction([
      prisma.example.count({ where: { grammarId: id } }),
      prisma.tip.count({ where: { grammarId: id } }),
      prisma.grammarQuiz.count({ where: { topicId: id } }),
      prisma.grammarProgress.count({ where: { grammarId: id } }),
      prisma.storyGrammarLink.count({ where: { grammarId: id } })
    ])

    const [examples, tips, quizzes, progress, storyLinks] = relatedRecords
    
    if (examples > 0 || tips > 0 || quizzes > 0 || progress > 0 || storyLinks > 0) {
      // Delete related records first
      await prisma.$transaction([
        prisma.grammarAttemptLog.deleteMany({ 
          where: { question: { quiz: { topicId: id } } } 
        }),
        prisma.grammarQuestion.deleteMany({ 
          where: { quiz: { topicId: id } } 
        }),
        prisma.grammarQuiz.deleteMany({ where: { topicId: id } }),
        prisma.example.deleteMany({ where: { grammarId: id } }),
        prisma.tip.deleteMany({ where: { grammarId: id } }),
        prisma.grammarProgress.deleteMany({ where: { grammarId: id } }),
        prisma.storyGrammarLink.deleteMany({ where: { grammarId: id } })
      ])
    }

    return prisma.grammarTopic.delete({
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