import "server-only";
import fs from "fs";
import path from "path";
import { parse } from "csv-parse/sync";

export const USER_AGENT = "tastedex/1.0 (personal library tracker)";

export function readCsv<T>(fileName: string): T[] {
  const raw = fs.readFileSync(
    path.join(process.cwd(), "lib", "data", fileName),
    "utf-8"
  );

  return parse(raw, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  }) as T[];
}