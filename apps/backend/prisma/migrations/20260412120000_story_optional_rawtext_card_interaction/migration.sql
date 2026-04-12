-- CreateEnum
CREATE TYPE "CardInteractionType" AS ENUM ('CHOICE');

-- AlterTable
ALTER TABLE "Story" ALTER COLUMN "rawText" DROP NOT NULL;

-- AlterTable
ALTER TABLE "StoryCard" ADD COLUMN "interactionType" "CardInteractionType" NOT NULL DEFAULT 'CHOICE';
