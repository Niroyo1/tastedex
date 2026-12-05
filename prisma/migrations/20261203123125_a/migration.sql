/*
  Warnings:

  - A unique constraint covering the columns `[userId,source,gameId]` on the table `Library` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[userId,source,movieId]` on the table `Library` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[userId,source,seriesId]` on the table `Library` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[userId,source,bookId]` on the table `Library` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[userId,source,musicArtistId]` on the table `Library` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[userId,source,mangaId]` on the table `Library` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "Library_rank_idx";

-- DropIndex
DROP INDEX "Library_source_bookId_key";

-- DropIndex
DROP INDEX "Library_source_gameId_key";

-- DropIndex
DROP INDEX "Library_source_mangaId_key";

-- DropIndex
DROP INDEX "Library_source_movieId_key";

-- DropIndex
DROP INDEX "Library_source_musicArtistId_key";

-- DropIndex
DROP INDEX "Library_source_seriesId_key";

-- AlterTable
ALTER TABLE "Library" ADD COLUMN     "userId" TEXT;

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "name" TEXT,
    "email" TEXT,
    "email_verified" TIMESTAMP(3),
    "image" TEXT,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "accounts" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "provider_account_id" TEXT NOT NULL,
    "refresh_token" TEXT,
    "access_token" TEXT,
    "expires_at" INTEGER,
    "token_type" TEXT,
    "scope" TEXT,
    "id_token" TEXT,
    "session_state" TEXT,

    CONSTRAINT "accounts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sessions" (
    "id" TEXT NOT NULL,
    "session_token" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "expires" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "verification_tokens" (
    "identifier" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "expires" TIMESTAMP(3) NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "accounts_provider_provider_account_id_key" ON "accounts"("provider", "provider_account_id");

-- CreateIndex
CREATE UNIQUE INDEX "sessions_session_token_key" ON "sessions"("session_token");

-- CreateIndex
CREATE UNIQUE INDEX "verification_tokens_identifier_token_key" ON "verification_tokens"("identifier", "token");

-- CreateIndex
CREATE INDEX "Library_userId_rank_idx" ON "Library"("userId", "rank");

-- CreateIndex
CREATE UNIQUE INDEX "Library_userId_source_gameId_key" ON "Library"("userId", "source", "gameId");

-- CreateIndex
CREATE UNIQUE INDEX "Library_userId_source_movieId_key" ON "Library"("userId", "source", "movieId");

-- CreateIndex
CREATE UNIQUE INDEX "Library_userId_source_seriesId_key" ON "Library"("userId", "source", "seriesId");

-- CreateIndex
CREATE UNIQUE INDEX "Library_userId_source_bookId_key" ON "Library"("userId", "source", "bookId");

-- CreateIndex
CREATE UNIQUE INDEX "Library_userId_source_musicArtistId_key" ON "Library"("userId", "source", "musicArtistId");

-- CreateIndex
CREATE UNIQUE INDEX "Library_userId_source_mangaId_key" ON "Library"("userId", "source", "mangaId");

-- AddForeignKey
ALTER TABLE "accounts" ADD CONSTRAINT "accounts_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Library" ADD CONSTRAINT "Library_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
