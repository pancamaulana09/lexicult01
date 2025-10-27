import prisma from '@/lib/prisma';

export const vocabService = {
  async listDecks({ take = 50 } = {}) {
    return prisma.vocabDeck.findMany({
      orderBy: { createdAt: 'desc' },
      take,
      select: {
        id: true,
        slug: true,
        title: true,
        description: true,
        tags: true,
        languageId: true,
        cardCount: true,
        completedCards: true,
        imageUrl: true,
        color: true,
        icon: true,
        level: true,
        difficulty: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  },

  async listWords({ take = 1000 } = {}) {
    return prisma.vocabWord.findMany({
      orderBy: { createdAt: 'desc' },
      take,
      select: {
        id: true,
        deckId: true,
        term: true,
        translation: true,
        definition: true,
        example: true,
        exampleTranslation: true,
        level: true,
        difficulty: true,
        category: true,
        imageUrl: true,
        phonetic: true,
        partOfSpeech: true,
        xpEarned: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  },

  async createDeck(data: {
    title: string;
    description?: string;
    category?: string;
    level?: string;
    difficulty?: string;
    imageUrl?: string;
    color?: string;
    icon?: string;
  }) {
    return prisma.vocabDeck.create({ data });
  },

  async updateDeck(id: string, data: Partial<any>) {
    return prisma.vocabDeck.update({ where: { id }, data });
  },

  async deleteDeck(id: string) {
    // Cascade delete is handled in prisma schema relations
    return prisma.vocabDeck.delete({ where: { id } });
  },

  async createWord(data: {
    deckId: string;
    term: string;
    translation?: string;
    definition?: string;
    example?: string;
    exampleTranslation?: string;
    level?: string;
    difficulty?: string;
    category?: string;
    phonetic?: string;
    partOfSpeech?: string;
    imageUrl?: string;
  }) {
    return prisma.vocabWord.create({ data });
  },

  async deleteWord(id: string) {
    return prisma.vocabWord.delete({ where: { id } });
  },
};

export default vocabService;
