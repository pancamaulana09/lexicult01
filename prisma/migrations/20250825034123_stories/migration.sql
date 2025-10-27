-- CreateTable
CREATE TABLE "public"."Story" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "content" TEXT NOT NULL,
    "translation" TEXT,
    "level" "public"."CEFRLevel" NOT NULL,
    "difficulty" "public"."Difficulty" NOT NULL DEFAULT 'MEDIUM',
    "tags" TEXT[],
    "languageId" INTEGER NOT NULL,
    "audioUrl" TEXT,
    "imageUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Story_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."StoryQuiz" (
    "id" TEXT NOT NULL,
    "storyId" TEXT NOT NULL,
    "question" TEXT NOT NULL,
    "options" TEXT[],
    "answer" TEXT NOT NULL,
    "explanation" TEXT,
    "difficulty" "public"."Difficulty",
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StoryQuiz_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."StoryProgress" (
    "id" TEXT NOT NULL,
    "userId" INTEGER NOT NULL,
    "storyId" TEXT NOT NULL,
    "completed" BOOLEAN NOT NULL DEFAULT false,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "score" INTEGER NOT NULL DEFAULT 0,
    "xpEarned" INTEGER NOT NULL DEFAULT 0,
    "correctCount" INTEGER NOT NULL DEFAULT 0,
    "incorrectCount" INTEGER NOT NULL DEFAULT 0,
    "completedAt" TIMESTAMP(3),
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StoryProgress_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."StoryAttemptLog" (
    "id" TEXT NOT NULL,
    "userId" INTEGER NOT NULL,
    "storyQuizId" TEXT NOT NULL,
    "correct" BOOLEAN NOT NULL,
    "answer" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StoryAttemptLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."StoryVocabLink" (
    "id" TEXT NOT NULL,
    "storyId" TEXT NOT NULL,
    "vocabId" TEXT NOT NULL,

    CONSTRAINT "StoryVocabLink_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."StoryGrammarLink" (
    "id" TEXT NOT NULL,
    "storyId" TEXT NOT NULL,
    "grammarId" TEXT NOT NULL,
    "questionId" TEXT,

    CONSTRAINT "StoryGrammarLink_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Story_slug_key" ON "public"."Story"("slug");

-- CreateIndex
CREATE INDEX "StoryQuiz_storyId_idx" ON "public"."StoryQuiz"("storyId");

-- CreateIndex
CREATE UNIQUE INDEX "StoryProgress_userId_storyId_key" ON "public"."StoryProgress"("userId", "storyId");

-- CreateIndex
CREATE INDEX "StoryAttemptLog_userId_storyQuizId_idx" ON "public"."StoryAttemptLog"("userId", "storyQuizId");

-- CreateIndex
CREATE UNIQUE INDEX "StoryVocabLink_storyId_vocabId_key" ON "public"."StoryVocabLink"("storyId", "vocabId");

-- CreateIndex
CREATE UNIQUE INDEX "StoryGrammarLink_storyId_grammarId_key" ON "public"."StoryGrammarLink"("storyId", "grammarId");

-- AddForeignKey
ALTER TABLE "public"."Story" ADD CONSTRAINT "Story_languageId_fkey" FOREIGN KEY ("languageId") REFERENCES "public"."Language"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."StoryQuiz" ADD CONSTRAINT "StoryQuiz_storyId_fkey" FOREIGN KEY ("storyId") REFERENCES "public"."Story"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."StoryProgress" ADD CONSTRAINT "StoryProgress_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."StoryProgress" ADD CONSTRAINT "StoryProgress_storyId_fkey" FOREIGN KEY ("storyId") REFERENCES "public"."Story"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."StoryAttemptLog" ADD CONSTRAINT "StoryAttemptLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."StoryAttemptLog" ADD CONSTRAINT "StoryAttemptLog_storyQuizId_fkey" FOREIGN KEY ("storyQuizId") REFERENCES "public"."StoryQuiz"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."StoryVocabLink" ADD CONSTRAINT "StoryVocabLink_storyId_fkey" FOREIGN KEY ("storyId") REFERENCES "public"."Story"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."StoryVocabLink" ADD CONSTRAINT "StoryVocabLink_vocabId_fkey" FOREIGN KEY ("vocabId") REFERENCES "public"."VocabWord"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."StoryGrammarLink" ADD CONSTRAINT "StoryGrammarLink_storyId_fkey" FOREIGN KEY ("storyId") REFERENCES "public"."Story"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."StoryGrammarLink" ADD CONSTRAINT "StoryGrammarLink_grammarId_fkey" FOREIGN KEY ("grammarId") REFERENCES "public"."GrammarTopic"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."StoryGrammarLink" ADD CONSTRAINT "StoryGrammarLink_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "public"."GrammarQuestion"("id") ON DELETE CASCADE ON UPDATE CASCADE;
