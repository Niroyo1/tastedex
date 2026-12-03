import fs from "fs";
import path from "path";
import { parse } from "csv-parse/sync";

export interface BookCsvRow {
  name: string;
  link: string;
  country: string;
}

const CSV_PATH = path.join(process.cwd(), "lib/data", "books.csv");

export function parseBooksCsv(): BookCsvRow[] {
  const raw = fs.readFileSync(CSV_PATH, "utf-8");

  return parse(raw, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  }) as BookCsvRow[];
}