import { PrismaClient, CEFRLevel, Difficulty, LearningGoal, LearningStyle } from '@/lib/generated/prisma';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding practice data...');

  // -------------------------------
  // Language
  // -------------------------------
  const english = await prisma.language.upsert({
    where: { code: 'en' },
    update: {},
    create: {
      code: 'en',
      name: 'English',
    },
  });

  // -------------------------------
  // User
  // -------------------------------
const user = await prisma.user.upsert({
  where: { clerkId: 'practice_user_123' },   // 👈 FIXED
  update: {},
  create: {
    clerkId: 'practice_user_123',
    email: 'practice@example.com',
    displayName: 'practicer',
    name: 'Practice User',
    age: 25,
    learningGoal: LearningGoal.DAILY,
    learningStyle: [LearningStyle.VISUAL, LearningStyle.READING],
    onboarded: true,
    onboardingCompletedAt: new Date(),
  },
});

  await prisma.userLanguage.upsert({
    where: { userId_languageId: { userId: user.id, languageId: english.id } },
    update: {},
    create: {
      userId: user.id,
      languageId: english.id,
      isPrimary: true,
      xp: 100,
      level: CEFRLevel.A1,
    },
  });

  // -------------------------------
  // Grammar Topic
  // -------------------------------
  const grammar = await prisma.grammarTopic.upsert({
    where: { languageId_slug: { languageId: english.id, slug: 'present-simple' } },
    update: {},
    create: {
      slug: 'present-simple',
      title: 'Present Simple Tense',
      shortDesc: 'Basic tense for routines and facts',
      fullDesc: 'Used to express habits, general truths, and fixed arrangements.',
      level: CEFRLevel.A1,
      difficulty: Difficulty.EASY,
      category: 'Tense',
      tags: ['verbs', 'present'],
      relatedTopics: [],
      languageId: english.id,
    },
  });

  // -------------------------------
  // Vocab Word
  // -------------------------------
  const vocab = await prisma.vocabWord.upsert({
    where: { languageId_term: { languageId: english.id, term: 'Hello' } },
    update: {},
    create: {
      slug: 'hello',
      term: 'Hello',
      translation: 'Hola',
      partOfSpeech: 'Interjection',
      definition: 'A greeting used when meeting someone',
      example: 'Hello, how are you?',
      exampleTranslation: 'Hola, ¿cómo estás?',
      level: CEFRLevel.A1,
      difficulty: Difficulty.EASY,
      tags: ['greeting'],
      languageId: english.id,
    },
  });

  // -------------------------------
  // Story
  // -------------------------------
  const story = await prisma.story.upsert({
    where: { slug: 'morning-routine' },
    update: {},
    create: {
      slug: 'morning-routine',
      title: 'A Morning Routine',
      description: 'A simple story using present simple tense.',
      content: 'Every day, Anna wakes up at 7 AM. She brushes her teeth and eats breakfast.',
      translation: 'Cada día, Anna se despierta a las 7 AM. Ella se cepilla los dientes y desayuna.',
      level: CEFRLevel.A1,
      difficulty: Difficulty.EASY,
      tags: ['daily life'],
      languageId: english.id,
    },
  });

  // Link vocab + grammar into story
  await prisma.storyVocabLink.upsert({
    where: { storyId_vocabId: { storyId: story.id, vocabId: vocab.id } },
    update: {},
    create: { storyId: story.id, vocabId: vocab.id },
  });

  await prisma.storyGrammarLink.upsert({
    where: { storyId_grammarId: { storyId: story.id, grammarId: grammar.id } },
    update: {},
    create: { storyId: story.id, grammarId: grammar.id },
  });

  console.log('✅ Practice seeding complete.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
