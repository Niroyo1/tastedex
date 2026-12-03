const USER_AGENT = "tastes-app/1.0 (personal library tracker)";

export interface OpenLibraryEdition {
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
export async function getEditionByOlid(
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
export function extractOlid(link: string): string | null {
  const match = link.match(/\/books\/(OL\d+M)/i);

  return match ? match[1] : null;
}