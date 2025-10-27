// lib/services/DeckService.ts
import { PrismaClient } from '@/lib/generated/prisma/client';
import { VocabDeck, VocabWord } from '@/types/vocab';
import { XPService } from './XPService';

const prisma = new PrismaClient();

export class DeckService {
  /**
   * Get all vocab decks with optional user progress
   */
  static async getDecks(userId?: number): Promise<VocabDeck[]> {
    const decks = await prisma.vocabDeck.findMany({
      include: {
        words: {
          include: {
            vocab: true,
          },
        },
      },
    });

    // 🔹 No user logged in → return plain decks
    if (!userId) {
      return decks.map(deck => ({
        ...deck,
        userProgress: undefined,
      })) as VocabDeck[];
    }

    // 🔹 With user progress
    const decksWithProgress: VocabDeck[] = [];

    for (const deck of decks) {
      const vocabIds = deck.words.map(w => w.vocabId);

      if (vocabIds.length === 0) {
        decksWithProgress.push({
          ...deck,
          userProgress: { completed: false, progress: 0 },
        } as VocabDeck);
        continue;
      }

      const progresses = await prisma.vocabProgress.findMany({
        where: {
          userId,
          vocabId: { in: vocabIds },
        },
      });

      const completedCount = progresses.filter(p => p.completed).length;
      const progress = Math.round((completedCount / vocabIds.length) * 100);

      decksWithProgress.push({
        ...deck,
        userProgress: {
          completed: progress === 100,
          progress,
        },
      } as VocabDeck);
    }

    return decksWithProgress;
  }

  /**
   * Get vocab words for review in a deck with progress
   */
static async getDeckReview(slug: string, userId: number): Promise<VocabWord[]> {
  const deck = await prisma.vocabDeck.findUnique({
    where: { slug },
    include: {
      words: {
        include: {
          vocab: {  
            include: {
              progress: { where: { userId } },
            },
          },
        },
      },
    },
  });

  if (!deck) return [];

  return deck.words.map(dw => ({
    ...dw.vocab,
    userProgress: dw.vocab.progress[0] ?? undefined,
  }));
}


  /**
   * Mark all words in a deck as completed for a user
   */
  static async completeDeck(deckId: string, userId: number): Promise<void> {
    // Get all words in the deck
    const deckWords = await prisma.deckWord.findMany({
      where: { deckId },
      select: { vocabId: true },
    });

    const vocabIds = deckWords.map(dw => dw.vocabId);
    if (vocabIds.length === 0) return;

    // 🔹 Ensure progress exists & mark completed
    await Promise.all(
      vocabIds.map(id =>
        prisma.vocabProgress.upsert({
          where: { userId_vocabId: { userId, vocabId: id } },
          update: { completed: true, completedAt: new Date() },
          create: { userId, vocabId: id, completed: true, completedAt: new Date() },
        })
      )
    );

    // 🔹 Grant XP for completing deck (adjust XP value as needed)
    await XPService.grantXP(
      userId,
      100,
      'deck_completion',
      `Completed deck ${deckId}`,
    );
  }
}
