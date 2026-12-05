/*
  Warnings:

  - A unique constraint covering the columns `[source,gameId]` on the table `Library` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[source,movieId]` on the table `Library` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[source,seriesId]` on the table `Library` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[source,bookId]` on the table `Library` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[source,musicArtistId]` on the table `Library` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[source,mangaId]` on the table `Library` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "Library_source_gameId_key" ON "Library"("source", "gameId");

-- CreateIndex
CREATE UNIQUE INDEX "Library_source_movieId_key" ON "Library"("source", "movieId");

-- CreateIndex
CREATE UNIQUE INDEX "Library_source_seriesId_key" ON "Library"("source", "seriesId");

-- CreateIndex
CREATE UNIQUE INDEX "Library_source_bookId_key" ON "Library"("source", "bookId");

-- CreateIndex
CREATE UNIQUE INDEX "Library_source_musicArtistId_key" ON "Library"("source", "musicArtistId");

-- CreateIndex
CREATE UNIQUE INDEX "Library_source_mangaId_key" ON "Library"("source", "mangaId");
