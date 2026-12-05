import "server-only";
import { LibrarySource, MediaType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { readCsv, USER_AGENT } from "./shared";

interface BookCsvRow {
  name: string;
  link: string;
  country: string;
}

interface OpenLibraryEdition {
  title: string;
  authors: string[];
  pageCount: number | null;
  cover: string | null;
  publisher: string | null;
  publishedDate: string | null;
  isbn: string | null;
}

/**
 * Fetches a single edition from Open Library's Books API using its OLID
 * (e.g. "OL7999773M", the id embedded in an openlibrary.org/books/... link).
 * Uses jscmd=data, which returns author names already resolved (no second
 * request needed) plus cover URLs, page count, publisher, and identifiers.
 *
 * Returns null if Open Library has no record for this OLID.
 */
async function getEditionByOlid(
  olid: string
): Promise<OpenLibraryEdition | null> {
  const url = `https://openlibrary.org/api/books?bibkeys=OLID:${olid}&jscmd=data&format=json`;

  const response = await fetch(url, {
    headers: { "User-Agent": USER_AGENT },
  });

  if (!response.ok) {
    throw new Error(
      `Open Library request failed for ${olid}: ${response.status}`
    );
  }

  const data = await response.json();
  const entry = data[`OLID:${olid}`];

  if (!entry) return null;

  return {
    title: entry.title,
    authors: (entry.authors ?? []).map((a: { name: string }) => a.name),
    pageCount: entry.number_of_pages ?? null,
    cover: entry.cover?.large ?? entry.cover?.medium ?? null,
    publisher: entry.publishers?.[0]?.name ?? null,
    publishedDate: entry.publish_date ?? null,
    isbn:
      entry.identifiers?.isbn_13?.[0] ??
      entry.identifiers?.isbn_10?.[0] ??
      null,
  };
}

/**
 * Extracts the OLID from an openlibrary.org book link, e.g.
 * "https://openlibrary.org/books/OL7999773M/No_Longer_Human" -> "OL7999773M"
 */
function extractOlid(link: string): string | null {
  const match = link.match(/\/books\/(OL\d+M)/i);

  return match ? match[1] : null;
}

export async function importBooks(userId: string) {
  const rows = readCsv<BookCsvRow>("books.csv");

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

    const data = {
      title: edition.title || row.name,
      author: edition.authors.join(", ") || null,
      cover: edition.cover,
      pageCount: edition.pageCount,
      publisher: edition.publisher,
      publishedDate: edition.publishedDate,
      country: row.country || null,
    };

    const existed = await prisma.book.findUnique({
      where: { openLibraryId: olid },
      select: { id: true },
    });

    const book = await prisma.book.upsert({
      where: { openLibraryId: olid },
      update: data,
      create: { ...data, openLibraryId: olid },
      select: { id: true },
    });

    await prisma.library.upsert({
      where: {
        userId_source_bookId: {
          userId,
          source: LibrarySource.OPEN_LIBRARY,
          bookId: book.id,
        },
      },
      update: {},
      create: {
        userId,
        type: MediaType.BOOK,
        source: LibrarySource.OPEN_LIBRARY,
        bookId: book.id,
      },
    });

    existed ? updated++ : imported++;
  }

  return {
    total: rows.length,
    imported,
    updated,
    skipped,
  };
}