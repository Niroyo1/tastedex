import fs from "fs";
import path from "path";
import { parse } from "csv-parse/sync";

export type ImdbMediaType = "MOVIE" | "SERIES";

export interface ImdbMedia {
  imdbId: string;
  title: string;
  type: ImdbMediaType;
  imdbRating: number | null;
  runtime: number | null;
  releaseDate: string | null;
  imdbUrl: string;
}

function getMediaType(
  titleType: string
): ImdbMediaType | null {
  switch (titleType) {
    case "Movie":
      return "MOVIE";

    case "TV Series":
    case "TV Mini Series":
    case "TV Special":
      return "SERIES";

    default:
      return null;
  }
}

export function parseImdbCsv(): ImdbMedia[] {
  const filePath = path.join(
    process.cwd(),
    "lib",
    "data",
    "movies.csv"
  );

  const file = fs.readFileSync(filePath, "utf-8");

  const records = parse(file, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  });

  return records
    .map((row: any) => {
      const type = getMediaType(row["Title Type"]);

      if (!row.Const || !row.Title || !type) {
        return null;
      }

      return {
        imdbId: row.Const,

        title: row.Title,

        type,

        imdbRating:
          row["IMDb Rating"] === ""
            ? null
            : Number(row["IMDb Rating"]),

        runtime:
          row["Runtime (mins)"] === ""
            ? null
            : Number(row["Runtime (mins)"]),

        releaseDate:
          row["Release Date"] === ""
            ? null
            : row["Release Date"],

        imdbUrl: row.URL,
      };
    })
    .filter(
      (item): item is ImdbMedia => item !== null
    );
}