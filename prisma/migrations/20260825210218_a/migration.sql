/*
  Warnings:

  - A unique constraint covering the columns `[source,mangaId]` on the table `Library` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Library" ADD COLUMN     "rank" INTEGER;

-- CreateIndex
CREATE INDEX "Library_rank_idx" ON "Library"("rank");

-- CreateIndex
CREATE UNIQUE INDEX "Library_source_mangaId_key" ON "Library"("source", "mangaId");
