-- DropForeignKey
ALTER TABLE "Library" DROP CONSTRAINT "Library_userId_fkey";

-- AlterTable
ALTER TABLE "Library" ADD COLUMN     "avgScore" DOUBLE PRECISION,
ADD COLUMN     "ratingCount" INTEGER NOT NULL DEFAULT 0,
ALTER COLUMN "userId" DROP NOT NULL;

-- CreateTable
CREATE TABLE "UserItem" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "libraryId" TEXT NOT NULL,
    "score" INTEGER,
    "favorite" BOOLEAN NOT NULL DEFAULT false,
    "status" "LibraryStatus" NOT NULL DEFAULT 'BACKLOG',
    "notes" TEXT,
    "ignored" BOOLEAN NOT NULL DEFAULT false,
    "ratedAt" TIMESTAMP(3),
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UserItem_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "UserItem_libraryId_idx" ON "UserItem"("libraryId");

-- CreateIndex
CREATE INDEX "UserItem_userId_score_idx" ON "UserItem"("userId", "score");

-- CreateIndex
CREATE UNIQUE INDEX "UserItem_userId_libraryId_key" ON "UserItem"("userId", "libraryId");

-- CreateIndex
CREATE INDEX "Library_avgScore_idx" ON "Library"("avgScore");

-- AddForeignKey
ALTER TABLE "UserItem" ADD CONSTRAINT "UserItem_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserItem" ADD CONSTRAINT "UserItem_libraryId_fkey" FOREIGN KEY ("libraryId") REFERENCES "Library"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Library" ADD CONSTRAINT "Library_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
