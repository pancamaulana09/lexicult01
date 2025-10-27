/*
  Warnings:

  - You are about to drop the column `followers` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `following` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `goal` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `languagesLearning` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `level` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `streak` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `xp` on the `User` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[languageId,slug]` on the table `GrammarTopic` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `languageId` to the `GrammarTopic` table without a default value. This is not possible if the table is not empty.
  - Made the column `displayName` on table `User` required. This step will fail if there are existing NULL values in that column.

*/
-- DropIndex
DROP INDEX "public"."GrammarTopic_slug_key";

-- AlterTable
ALTER TABLE "public"."GrammarProgress" ADD COLUMN     "attempts" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "public"."GrammarQuestion" ADD COLUMN     "order" INTEGER NOT NULL DEFAULT 0,
ALTER COLUMN "options" SET DEFAULT ARRAY[]::TEXT[];

-- AlterTable
ALTER TABLE "public"."GrammarQuizProgress" ADD COLUMN     "attempts" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "public"."GrammarTopic" ADD COLUMN     "languageId" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "public"."User" DROP COLUMN "followers",
DROP COLUMN "following",
DROP COLUMN "goal",
DROP COLUMN "languagesLearning",
DROP COLUMN "level",
DROP COLUMN "streak",
DROP COLUMN "xp",
ADD COLUMN     "dailyGoal" INTEGER NOT NULL DEFAULT 60,
ADD COLUMN     "totalStreak" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "totalXp" INTEGER NOT NULL DEFAULT 0,
ALTER COLUMN "displayName" SET NOT NULL;

-- CreateTable
CREATE TABLE "public"."UserFollow" (
    "followerId" INTEGER NOT NULL,
    "followingId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UserFollow_pkey" PRIMARY KEY ("followerId","followingId")
);

-- CreateTable
CREATE TABLE "public"."Language" (
    "id" SERIAL NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Language_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."UserLanguage" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "languageId" INTEGER NOT NULL,
    "xp" INTEGER NOT NULL DEFAULT 0,
    "level" "public"."CEFRLevel" NOT NULL DEFAULT 'A1',
    "streak" INTEGER NOT NULL DEFAULT 0,
    "longestStreak" INTEGER NOT NULL DEFAULT 0,
    "studyTime" INTEGER NOT NULL DEFAULT 0,
    "dailyGoal" INTEGER NOT NULL DEFAULT 30,
    "isPrimary" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UserLanguage_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "UserFollow_followingId_idx" ON "public"."UserFollow"("followingId");

-- CreateIndex
CREATE INDEX "UserFollow_createdAt_idx" ON "public"."UserFollow"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "Language_code_key" ON "public"."Language"("code");

-- CreateIndex
CREATE INDEX "UserLanguage_xp_idx" ON "public"."UserLanguage"("xp");

-- CreateIndex
CREATE INDEX "UserLanguage_streak_idx" ON "public"."UserLanguage"("streak");

-- CreateIndex
CREATE INDEX "UserLanguage_level_idx" ON "public"."UserLanguage"("level");

-- CreateIndex
CREATE INDEX "UserLanguage_isPrimary_idx" ON "public"."UserLanguage"("isPrimary");

-- CreateIndex
CREATE UNIQUE INDEX "UserLanguage_userId_languageId_key" ON "public"."UserLanguage"("userId", "languageId");

-- CreateIndex
CREATE INDEX "GrammarProgress_userId_idx" ON "public"."GrammarProgress"("userId");

-- CreateIndex
CREATE INDEX "GrammarProgress_completed_idx" ON "public"."GrammarProgress"("completed");

-- CreateIndex
CREATE INDEX "GrammarProgress_updatedAt_idx" ON "public"."GrammarProgress"("updatedAt");

-- CreateIndex
CREATE INDEX "GrammarQuestion_quizId_order_idx" ON "public"."GrammarQuestion"("quizId", "order");

-- CreateIndex
CREATE INDEX "GrammarQuiz_topicId_idx" ON "public"."GrammarQuiz"("topicId");

-- CreateIndex
CREATE INDEX "GrammarQuizProgress_userId_idx" ON "public"."GrammarQuizProgress"("userId");

-- CreateIndex
CREATE INDEX "GrammarQuizProgress_completed_idx" ON "public"."GrammarQuizProgress"("completed");

-- CreateIndex
CREATE INDEX "GrammarQuizProgress_updatedAt_idx" ON "public"."GrammarQuizProgress"("updatedAt");

-- CreateIndex
CREATE INDEX "GrammarTopic_languageId_level_idx" ON "public"."GrammarTopic"("languageId", "level");

-- CreateIndex
CREATE INDEX "GrammarTopic_languageId_difficulty_idx" ON "public"."GrammarTopic"("languageId", "difficulty");

-- CreateIndex
CREATE UNIQUE INDEX "GrammarTopic_languageId_slug_key" ON "public"."GrammarTopic"("languageId", "slug");

-- CreateIndex
CREATE INDEX "Notification_read_idx" ON "public"."Notification"("read");

-- CreateIndex
CREATE INDEX "Notification_createdAt_idx" ON "public"."Notification"("createdAt");

-- AddForeignKey
ALTER TABLE "public"."UserFollow" ADD CONSTRAINT "UserFollow_followerId_fkey" FOREIGN KEY ("followerId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."UserFollow" ADD CONSTRAINT "UserFollow_followingId_fkey" FOREIGN KEY ("followingId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."UserLanguage" ADD CONSTRAINT "UserLanguage_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."UserLanguage" ADD CONSTRAINT "UserLanguage_languageId_fkey" FOREIGN KEY ("languageId") REFERENCES "public"."Language"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."GrammarTopic" ADD CONSTRAINT "GrammarTopic_languageId_fkey" FOREIGN KEY ("languageId") REFERENCES "public"."Language"("id") ON DELETE CASCADE ON UPDATE CASCADE;
