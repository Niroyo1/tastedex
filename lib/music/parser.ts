import fs from "fs";
import path from "path";
import { parse } from "csv-parse/sync";

export interface MusicArtist {
  name: string;
  spotifyUrl: string;
  spotifyId: string;
  country: string | null;
}

function extractSpotifyId(url: string) {
  const match = url.match(
    /open\.spotify\.com\/artist\/([a-zA-Z0-9]+)/
  );

  return match?.[1] ?? null;
}

export function parseMusicArtists(): MusicArtist[] {
  const filePath = path.join(
    process.cwd(),
    "lib",
    "data",
    "music-artists.csv"
  );

  const file = fs.readFileSync(filePath, "utf-8");

  const records = parse(file, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  });

  return records
    .map((row: any) => {
      if (!row.artist || !row.link) {
        return null;
      }

      const spotifyId = extractSpotifyId(row.link);

      if (!spotifyId) {
        console.warn(
          `Invalid Spotify artist URL: ${row.link}`
        );

        return null;
      }

      return {
        name: row.artist,
        spotifyUrl: row.link,
        country: row.country?.trim().toUpperCase() || null,
        spotifyId,
      };
    })
    .filter(
      (item): item is MusicArtist => item !== null
    );
}