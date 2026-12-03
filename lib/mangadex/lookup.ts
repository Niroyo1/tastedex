const USER_AGENT = "tastes-app/1.0 (personal library tracker)";

export interface MangaDexManga {
  title: string;
  author: string | null;
  cover: string | null;
  publicationStatus: string | null;
  volumes: number | null;
  chapters: number | null;
}

// Preferred order for picking a title out of MangaDex's localized title
// object, e.g. { en: "...", ja: "...", "ja-ro": "..." }.
const TITLE_LANG_PRIORITY = ["en", "ja-ro", "ja"];

/**
 * Fetches a manga from MangaDex by its UUID (the id embedded in a
 * mangadex.org/title/{uuid}/... link). Uses reference expansion
 * (includes[]=author&includes[]=artist&includes[]=cover_art) so author
 * name and cover filename come back in the same request — no follow-up
 * calls needed.
 *
 * Returns null if MangaDex has no record for this id.
 */
export async function getMangaById(id: string): Promise<MangaDexManga | null> {
  const url =
    `https://api.mangadex.org/manga/${id}` +
    `?includes[]=author&includes[]=artist&includes[]=cover_art`;

  const response = await fetch(url, {
    headers: { "User-Agent": USER_AGENT },
  });

  if (response.status === 404) return null;

  if (!response.ok) {
    throw new Error(`MangaDex request failed for ${id}: ${response.status}`);
  }

  const { data } = await response.json();

  if (!data) return null;

  const attrs = data.attributes;

  const title = pickTitle(attrs.title);

  const authorNames = data.relationships
    .filter((r: { type: string }) => r.type === "author" || r.type === "artist")
    .map((r: { attributes?: { name?: string } }) => r.attributes?.name)
    .filter((name: string | undefined, i: number, arr: (string | undefined)[]) =>
      Boolean(name) && arr.indexOf(name) === i // de-dupe (author == artist is common)
    );

  const coverRel = data.relationships.find(
    (r: { type: string }) => r.type === "cover_art"
  );
  const fileName = coverRel?.attributes?.fileName;

  return {
    title,
    author: authorNames.length > 0 ? authorNames.join(", ") : null,
    cover: fileName
      ? `https://uploads.mangadex.org/covers/${id}/${fileName}`
      : null,
    publicationStatus: attrs.status ?? null,
    volumes: attrs.lastVolume ? parseInt(attrs.lastVolume, 10) || null : null,
    chapters: attrs.lastChapter ? parseFloat(attrs.lastChapter) || null : null,
  };
}

function pickTitle(titleObj: Record<string, string> | undefined): string {
  if (!titleObj) return "";

  for (const lang of TITLE_LANG_PRIORITY) {
    if (titleObj[lang]) return titleObj[lang];
  }

  return Object.values(titleObj)[0] ?? "";
}

/**
 * Extracts the manga UUID from a mangadex.org link, e.g.
 * "https://mangadex.org/title/a1c7c817-4e59-43b7-9365-09675a149a6f/one-piece"
 * -> "a1c7c817-4e59-43b7-9365-09675a149a6f"
 */
export function extractMangaDexId(link: string): string | null {
  const match = link.match(
    /\/title\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i
  );

  return match ? match[1] : null;
}