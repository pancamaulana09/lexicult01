import prisma from '@/lib/prisma'
import { AdminVocabWord, CreateVocabWordInput, PaginatedResponse, PaginationParams } from '@/lib/types/admin'

export class AdminVocabService {
  static async getAllVocabWords(params: PaginationParams = {}): Promise<PaginatedResponse<AdminVocabWord>> {
    const { page = 1, limit = 10, search = '', sortBy = 'createdAt', sortOrder = 'desc', languageId } = params
    
    const skip = (page - 1) * limit
    const where: any = {}

    if (search) {
      where.OR = [
        { term: { contains: search, mode: 'insensitive' } },
        { translation: { contains: search, mode: 'insensitive' } },
        { tags: { hasSome: [search] } },
        { partOfSpeech: { contains: search, mode: 'insensitive' } }
      ]
    }

    if (languageId) {
      where.languageId = parseInt(languageId as string)
    }

    const [vocabWords, total] = await Promise.all([
      prisma.vocabWord.findMany({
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
      prisma.vocabWord.count({ where })
    ])

    return {
      data: vocabWords,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    }
  }

  static async getVocabWordById(id: string): Promise<AdminVocabWord | null> {
    return prisma.vocabWord.findUnique({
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

  static async createVocabWord(data: CreateVocabWordInput): Promise<AdminVocabWord> {
    return prisma.vocabWord.create({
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

  static async updateVocabWord(id: string, data: Partial<CreateVocabWordInput>): Promise<AdminVocabWord> {
    return prisma.vocabWord.update({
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

  static async deleteVocabWord(id: string): Promise<AdminVocabWord> {
    // Check for related records
    const relatedRecords = await prisma.$transaction([
      prisma.vocabProgress.count({ where: { vocabId: id } }),
      prisma.vocabAttemptLog.count({ where: { vocabId: id } }),
      prisma.deckWord.count({ where: { vocabId: id } }),
      prisma.storyVocabLink.count({ where: { vocabId: id } })
    ])

    const [progress, attempts, deckWords, storyLinks] = relatedRecords
    
    if (progress > 0 || attempts > 0 || deckWords > 0 || storyLinks > 0) {
      // Delete related records first
      await prisma.$transaction([
        prisma.vocabProgress.deleteMany({ where: { vocabId: id } }),
        prisma.vocabAttemptLog.deleteMany({ where: { vocabId: id } }),
        prisma.deckWord.deleteMany({ where: { vocabId: id } }),
        prisma.storyVocabLink.deleteMany({ where: { vocabId: id } })
      ])
    }

    return prisma.vocabWord.delete({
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