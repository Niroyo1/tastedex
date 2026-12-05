-- CreateEnum
CREATE TYPE "MediaType" AS ENUM ('GAME', 'MOVIE', 'BOOK', 'SERIES', 'MUSIC');

-- CreateEnum
CREATE TYPE "LibrarySource" AS ENUM ('STEAM', 'MANUAL', 'IMDB', 'SPOTIFY');

-- CreateEnum
CREATE TYPE "LibraryStatus" AS ENUM ('BACKLOG', 'IN_PROGRESS', 'COMPLETED', 'DROPPED');

-- CreateTable
CREATE TABLE "Game" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "cover" TEXT,
    "hero" TEXT,
    "steamAppId" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Game_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Movie" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "cover" TEXT,
    "hero" TEXT,
    "imdbId" TEXT,
    "imdbRating" DOUBLE PRECISION,
    "imdbUrl" TEXT,
    "releaseDate" TEXT,
    "runtime" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Movie_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Series" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "cover" TEXT,
    "hero" TEXT,
    "imdbId" TEXT,
    "imdbRating" DOUBLE PRECISION,
    "imdbUrl" TEXT,
    "releaseDate" TEXT,
    "seasons" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Series_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Book" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "cover" TEXT,
    "hero" TEXT,
    "author" TEXT,
    "isbn" TEXT,
    "pageCount" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Book_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MusicArtist" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "cover" TEXT,
    "hero" TEXT,
    "spotifyId" TEXT NOT NULL,
    "spotifyUrl" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MusicArtist_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Library" (
    "id" TEXT NOT NULL,
    "type" "MediaType" NOT NULL,
    "source" "LibrarySource" NOT NULL,
    "gameId" TEXT,
    "movieId" TEXT,
    "seriesId" TEXT,
    "bookId" TEXT,
    "musicArtistId" TEXT,
    "score" INTEGER,
    "favorite" BOOLEAN NOT NULL DEFAULT false,
    "status" "LibraryStatus" NOT NULL DEFAULT 'BACKLOG',
    "hoursPlayed" DOUBLE PRECISION,
    "notes" TEXT,
    "ignored" BOOLEAN NOT NULL DEFAULT false,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Library_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Game_steamAppId_key" ON "Game"("steamAppId");

-- CreateIndex
CREATE UNIQUE INDEX "Movie_imdbId_key" ON "Movie"("imdbId");

-- CreateIndex
CREATE UNIQUE INDEX "Series_imdbId_key" ON "Series"("imdbId");

-- CreateIndex
CREATE UNIQUE INDEX "Book_isbn_key" ON "Book"("isbn");

-- CreateIndex
CREATE UNIQUE INDEX "MusicArtist_spotifyId_key" ON "MusicArtist"("spotifyId");

-- CreateIndex
CREATE UNIQUE INDEX "MusicArtist_spotifyUrl_key" ON "MusicArtist"("spotifyUrl");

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

-- AddForeignKey
ALTER TABLE "Library" ADD CONSTRAINT "Library_gameId_fkey" FOREIGN KEY ("gameId") REFERENCES "Game"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Library" ADD CONSTRAINT "Library_movieId_fkey" FOREIGN KEY ("movieId") REFERENCES "Movie"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Library" ADD CONSTRAINT "Library_seriesId_fkey" FOREIGN KEY ("seriesId") REFERENCES "Series"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Library" ADD CONSTRAINT "Library_bookId_fkey" FOREIGN KEY ("bookId") REFERENCES "Book"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Library" ADD CONSTRAINT "Library_musicArtistId_fkey" FOREIGN KEY ("musicArtistId") REFERENCES "MusicArtist"("id") ON DELETE SET NULL ON UPDATE CASCADE;
