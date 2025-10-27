-- DropIndex
DROP INDEX "public"."ChatParticipant_userId_idx";

-- DropIndex
DROP INDEX "public"."ChatRoom_createdAt_idx";

-- DropIndex
DROP INDEX "public"."GrammarAttemptLog_questionId_idx";

-- DropIndex
DROP INDEX "public"."GrammarAttemptLog_userId_idx";

-- DropIndex
DROP INDEX "public"."GrammarProgress_completed_idx";

-- DropIndex
DROP INDEX "public"."GrammarProgress_updatedAt_idx";

-- DropIndex
DROP INDEX "public"."GrammarProgress_userId_idx";

-- DropIndex
DROP INDEX "public"."GrammarQuiz_topicId_idx";

-- DropIndex
DROP INDEX "public"."GrammarQuizProgress_completed_idx";

-- DropIndex
DROP INDEX "public"."GrammarQuizProgress_updatedAt_idx";

-- DropIndex
DROP INDEX "public"."GrammarQuizProgress_userId_idx";

-- DropIndex
DROP INDEX "public"."GrammarTopic_languageId_difficulty_idx";

-- DropIndex
DROP INDEX "public"."GrammarTopic_languageId_level_idx";

-- DropIndex
DROP INDEX "public"."Message_createdAt_idx";

-- DropIndex
DROP INDEX "public"."Message_senderId_idx";

-- DropIndex
DROP INDEX "public"."Notification_createdAt_idx";

-- DropIndex
DROP INDEX "public"."Notification_read_idx";

-- DropIndex
DROP INDEX "public"."Notification_userId_idx";

-- DropIndex
DROP INDEX "public"."Post_createdAt_idx";

-- DropIndex
DROP INDEX "public"."Post_language_idx";

-- DropIndex
DROP INDEX "public"."PostComment_postId_idx";

-- DropIndex
DROP INDEX "public"."PostLike_postId_idx";

-- DropIndex
DROP INDEX "public"."RealtimeEvent_createdAt_idx";

-- DropIndex
DROP INDEX "public"."RealtimeNotification_createdAt_idx";

-- DropIndex
DROP INDEX "public"."RealtimeNotification_userId_idx";

-- DropIndex
DROP INDEX "public"."UserFollow_createdAt_idx";

-- DropIndex
DROP INDEX "public"."UserLanguage_isPrimary_idx";

-- DropIndex
DROP INDEX "public"."UserLanguage_level_idx";

-- DropIndex
DROP INDEX "public"."UserLanguage_streak_idx";

-- DropIndex
DROP INDEX "public"."UserLanguage_xp_idx";

-- AlterTable
ALTER TABLE "public"."GrammarQuestion" ALTER COLUMN "options" DROP DEFAULT;

-- AlterTable
ALTER TABLE "public"."GrammarQuizProgress" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "public"."PostComment" ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- CreateTable
CREATE TABLE "public"."VocabWord" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "term" TEXT NOT NULL,
    "translation" TEXT NOT NULL,
    "phonetic" TEXT,
    "partOfSpeech" TEXT,
    "gender" TEXT,
    "definition" TEXT,
    "example" TEXT,
    "exampleTranslation" TEXT,
    "audioUrl" TEXT,
    "imageUrl" TEXT,
    "level" "public"."CEFRLevel" NOT NULL,
    "difficulty" "public"."Difficulty" NOT NULL DEFAULT 'MEDIUM',
    "tags" TEXT[],
    "languageId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VocabWord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."VocabProgress" (
    "id" TEXT NOT NULL,
    "userId" INTEGER NOT NULL,
    "vocabId" TEXT NOT NULL,
    "score" INTEGER NOT NULL DEFAULT 0,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "correctCount" INTEGER NOT NULL DEFAULT 0,
    "incorrectCount" INTEGER NOT NULL DEFAULT 0,
    "xpEarned" INTEGER NOT NULL DEFAULT 0,
    "strength" DOUBLE PRECISION,
    "lastReviewedAt" TIMESTAMP(3),
    "nextReviewAt" TIMESTAMP(3),
    "completed" BOOLEAN NOT NULL DEFAULT false,
    "completedAt" TIMESTAMP(3),
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VocabProgress_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."VocabAttemptLog" (
    "id" TEXT NOT NULL,
    "userId" INTEGER NOT NULL,
    "vocabId" TEXT NOT NULL,
    "mode" TEXT NOT NULL,
    "answer" TEXT NOT NULL,
    "correct" BOOLEAN NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VocabAttemptLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."VocabDeck" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "tags" TEXT[],
    "languageId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VocabDeck_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."DeckWord" (
    "id" TEXT NOT NULL,
    "deckId" TEXT NOT NULL,
    "vocabId" TEXT NOT NULL,

    CONSTRAINT "DeckWord_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "VocabWord_slug_key" ON "public"."VocabWord"("slug");

-- CreateIndex
CREATE INDEX "VocabWord_languageId_level_idx" ON "public"."VocabWord"("languageId", "level");

-- CreateIndex
CREATE INDEX "VocabWord_languageId_difficulty_idx" ON "public"."VocabWord"("languageId", "difficulty");

-- CreateIndex
CREATE UNIQUE INDEX "VocabWord_languageId_term_key" ON "public"."VocabWord"("languageId", "term");

-- CreateIndex
CREATE INDEX "VocabProgress_nextReviewAt_idx" ON "public"."VocabProgress"("nextReviewAt");

-- CreateIndex
CREATE UNIQUE INDEX "VocabProgress_userId_vocabId_key" ON "public"."VocabProgress"("userId", "vocabId");

-- CreateIndex
CREATE INDEX "VocabAttemptLog_userId_vocabId_idx" ON "public"."VocabAttemptLog"("userId", "vocabId");

-- CreateIndex
CREATE UNIQUE INDEX "VocabDeck_slug_key" ON "public"."VocabDeck"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "DeckWord_deckId_vocabId_key" ON "public"."DeckWord"("deckId", "vocabId");

-- CreateIndex
CREATE INDEX "Example_grammarId_idx" ON "public"."Example"("grammarId");

-- CreateIndex
CREATE INDEX "GrammarAttemptLog_userId_questionId_idx" ON "public"."GrammarAttemptLog"("userId", "questionId");

-- CreateIndex
CREATE INDEX "GrammarProgress_nextReviewAt_idx" ON "public"."GrammarProgress"("nextReviewAt");

-- CreateIndex
CREATE INDEX "GrammarTopic_level_idx" ON "public"."GrammarTopic"("level");

-- CreateIndex
CREATE INDEX "GrammarTopic_difficulty_idx" ON "public"."GrammarTopic"("difficulty");

-- CreateIndex
CREATE INDEX "Notification_userId_read_idx" ON "public"."Notification"("userId", "read");

-- CreateIndex
CREATE INDEX "PostComment_postId_createdAt_idx" ON "public"."PostComment"("postId", "createdAt");

-- CreateIndex
CREATE INDEX "RealtimeNotification_userId_read_idx" ON "public"."RealtimeNotification"("userId", "read");

-- CreateIndex
CREATE INDEX "Tip_grammarId_idx" ON "public"."Tip"("grammarId");

-- CreateIndex
CREATE INDEX "UserFollow_followerId_idx" ON "public"."UserFollow"("followerId");

-- AddForeignKey
ALTER TABLE "public"."VocabWord" ADD CONSTRAINT "VocabWord_languageId_fkey" FOREIGN KEY ("languageId") REFERENCES "public"."Language"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."VocabProgress" ADD CONSTRAINT "VocabProgress_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."VocabProgress" ADD CONSTRAINT "VocabProgress_vocabId_fkey" FOREIGN KEY ("vocabId") REFERENCES "public"."VocabWord"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."VocabAttemptLog" ADD CONSTRAINT "VocabAttemptLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."VocabAttemptLog" ADD CONSTRAINT "VocabAttemptLog_vocabId_fkey" FOREIGN KEY ("vocabId") REFERENCES "public"."VocabWord"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."VocabDeck" ADD CONSTRAINT "VocabDeck_languageId_fkey" FOREIGN KEY ("languageId") REFERENCES "public"."Language"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."DeckWord" ADD CONSTRAINT "DeckWord_deckId_fkey" FOREIGN KEY ("deckId") REFERENCES "public"."VocabDeck"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."DeckWord" ADD CONSTRAINT "DeckWord_vocabId_fkey" FOREIGN KEY ("vocabId") REFERENCES "public"."VocabWord"("id") ON DELETE CASCADE ON UPDATE CASCADE;
