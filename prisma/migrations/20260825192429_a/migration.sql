-- AlterEnum
ALTER TYPE "LibrarySource" ADD VALUE 'MANGADEX';

-- AlterEnum
ALTER TYPE "MediaType" ADD VALUE 'MANGA';

-- AlterTable
ALTER TABLE "Library" ADD COLUMN     "mangaId" TEXT;

-- CreateTable
CREATE TABLE "Manga" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "cover" TEXT,
    "hero" TEXT,
    "author" TEXT,
    "publicationStatus" TEXT,
    "volumes" INTEGER,
    "chapters" DOUBLE PRECISION,
    "country" TEXT,
    "mangadexId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Manga_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Manga_mangadexId_key" ON "Manga"("mangadexId");

-- AddForeignKey
ALTER TABLE "Library" ADD CONSTRAINT "Library_mangaId_fkey" FOREIGN KEY ("mangaId") REFERENCES "Manga"("id") ON DELETE SET NULL ON UPDATE CASCADE;
