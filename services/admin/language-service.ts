import prisma from '@/lib/prisma'
import { AdminLanguage, CreateLanguageInput, PaginatedResponse, PaginationParams } from '@/lib/types/admin'

export class AdminLanguageService {
  static async getAllLanguages(params: PaginationParams = {}): Promise<PaginatedResponse<AdminLanguage>> {
    const { page = 1, limit = 10, search = '', sortBy = 'name', sortOrder = 'asc' } = params
    
    const skip = (page - 1) * limit
    const where = search ? {
      OR: [
        { name: { contains: search, mode: 'insensitive' } },
        { code: { contains: search, mode: 'insensitive' } }
      ]
    } : {}

    const [languages, total] = await Promise.all([
      prisma.language.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        select: {
          id: true,
          code: true,
          name: true,
          createdAt: true,
          updatedAt: true
        }
      }),
      prisma.language.count({ where })
    ])

    return {
      data: languages,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    }
  }

  static async getLanguageById(id: number): Promise<AdminLanguage | null> {
    return prisma.language.findUnique({
      where: { id },
      select: {
        id: true,
        code: true,
        name: true,
        createdAt: true,
        updatedAt: true
      }
    })
  }

  static async createLanguage(data: CreateLanguageInput): Promise<AdminLanguage> {
    return prisma.language.create({
      data,
      select: {
        id: true,
        code: true,
        name: true,
        createdAt: true,
        updatedAt: true
      }
    })
  }

  static async updateLanguage(id: number, data: Partial<CreateLanguageInput>): Promise<AdminLanguage> {
    return prisma.language.update({
      where: { id },
      data,
      select: {
        id: true,
        code: true,
        name: true,
        createdAt: true,
        updatedAt: true
      }
    })
  }

  static async deleteLanguage(id: number): Promise<AdminLanguage> {
    // Check for related records
    const relatedRecords = await prisma.$transaction([
      prisma.userLanguage.count({ where: { languageId: id } }),
      prisma.grammarTopic.count({ where: { languageId: id } }),
      prisma.vocabWord.count({ where: { languageId: id } }),
      prisma.story.count({ where: { languageId: id } })
    ])

    const [userLanguages, grammarTopics, vocabWords, stories] = relatedRecords
    
    if (userLanguages > 0 || grammarTopics > 0 || vocabWords > 0 || stories > 0) {
      throw new Error('Cannot delete language with related records. Please delete related records first.')
    }

    return prisma.language.delete({
      where: { id },
      select: {
        id: true,
        code: true,
        name: true,
        createdAt: true,
        updatedAt: true
      }
    })
  }
}