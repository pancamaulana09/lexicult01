-- AlterTable
ALTER TABLE "public"."Example" ADD COLUMN     "audioUrl" TEXT,
ADD COLUMN     "explanation" TEXT,
ADD COLUMN     "type" TEXT;

-- AlterTable
ALTER TABLE "public"."GrammarProgress" ADD COLUMN     "lastReviewedAt" TIMESTAMP(3),
ADD COLUMN     "nextReviewAt" TIMESTAMP(3),
ADD COLUMN     "strength" DOUBLE PRECISION;

-- AlterTable
ALTER TABLE "public"."GrammarQuestion" ADD COLUMN     "explanation" TEXT,
ADD COLUMN     "hint" TEXT,
ADD COLUMN     "timeLimit" INTEGER;

-- AlterTable
ALTER TABLE "public"."GrammarQuiz" ADD COLUMN     "type" TEXT NOT NULL DEFAULT 'MULTIPLE_CHOICE';

-- AlterTable
ALTER TABLE "public"."GrammarTopic" ADD COLUMN     "category" TEXT,
ADD COLUMN     "tags" TEXT[];

-- CreateTable
CREATE TABLE "public"."GrammarAttemptLog" (
    "id" TEXT NOT NULL,
    "userId" INTEGER NOT NULL,
    "questionId" TEXT NOT NULL,
    "correct" BOOLEAN NOT NULL,
    "answer" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GrammarAttemptLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "GrammarAttemptLog_userId_idx" ON "public"."GrammarAttemptLog"("userId");

-- CreateIndex
CREATE INDEX "GrammarAttemptLog_questionId_idx" ON "public"."GrammarAttemptLog"("questionId");

-- AddForeignKey
ALTER TABLE "public"."GrammarAttemptLog" ADD CONSTRAINT "GrammarAttemptLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."GrammarAttemptLog" ADD CONSTRAINT "GrammarAttemptLog_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "public"."GrammarQuestion"("id") ON DELETE CASCADE ON UPDATE CASCADE;
