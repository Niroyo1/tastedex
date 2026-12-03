import { prisma } from "@/lib/prisma";
import { parseBooksCsv } from "./parser";
import { extractOlid, getEditionByOlid } from "./lookup";
import { LibrarySource, MediaType } from "@prisma/client";

export async function importBooks(userId: string) {
  const rows = parseBooksCsv();

  let imported = 0;
  let updated = 0;
  let skipped = 0;

  for (const row of rows) {
    const olid = extractOlid(row.link);

    if (!olid) {
      console.error(`Couldn't extract an OLID from link: ${row.link}`);
      skipped++;
      continue;
    }

    const edition = await getEditionByOlid(olid);

    if (!edition) {
      console.error(`No Open Library record found for ${olid} (${row.name})`);
      skipped++;
      continue;
    }

    const existing = await prisma.book.findUnique({
      where: { openLibraryId: olid },
      include: {
        library: {
          where: { userId, source: LibrarySource.OPEN_LIBRARY },
        },
      },
    });

    const data = {
      title: edition.title || row.name,
      author: edition.authors.join(", ") || null,
      cover: edition.cover,
      pageCount: edition.pageCount,
      publisher: edition.publisher,
      publishedDate: edition.publishedDate,
      country: row.country || null,
    };

    if (existing) {
      await prisma.book.update({
        where: { id: existing.id },
        data,
      });

      if (existing.library.length === 0) {
        await prisma.library.create({
          data: {
            userId,
            type: MediaType.BOOK,
            source: LibrarySource.OPEN_LIBRARY,
            bookId: existing.id,

            score: null,
            favorite: false,
            status: "BACKLOG",
            notes: null,
            ignored: false,
          },
        });
      }

      updated++;
      continue;
    }

    await prisma.book.create({
      data: {
        ...data,
        openLibraryId: olid,

        library: {
          create: {
            userId,
            type: MediaType.BOOK,
            source: LibrarySource.OPEN_LIBRARY,
            score: null,
            favorite: false,
            status: "BACKLOG",
            notes: null,
            ignored: false,
          },
        },
      },
    });

    imported++;
  }

  return {
    total: rows.length,
    imported,
    updated,
    skipped,
  };
}