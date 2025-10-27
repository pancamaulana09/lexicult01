-- CreateEnum
CREATE TYPE "public"."LearningGoal" AS ENUM ('DAILY', 'WORK', 'STUDY', 'TRAVEL', 'OTHER');

-- CreateEnum
CREATE TYPE "public"."LearningStyle" AS ENUM ('VISUAL', 'AUDITORY', 'READING', 'KINESTHETIC');

-- AlterTable
ALTER TABLE "public"."User" ADD COLUMN     "age" INTEGER,
ADD COLUMN     "learningGoal" "public"."LearningGoal",
ADD COLUMN     "learningStyle" "public"."LearningStyle"[],
ADD COLUMN     "onboarded" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "onboardingCompletedAt" TIMESTAMP(3),
ADD COLUMN     "role" TEXT NOT NULL DEFAULT 'USER';
