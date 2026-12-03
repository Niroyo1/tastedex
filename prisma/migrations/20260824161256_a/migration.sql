/*
  Warnings:

  - You are about to drop the column `hoursPlayed` on the `Library` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Game" ADD COLUMN     "hoursPlayed" DOUBLE PRECISION;

-- AlterTable
ALTER TABLE "Library" DROP COLUMN "hoursPlayed";
