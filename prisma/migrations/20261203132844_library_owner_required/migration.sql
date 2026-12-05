/*
  Warnings:

  - Made the column `userId` on table `Library` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "Library" ALTER COLUMN "userId" SET NOT NULL;
