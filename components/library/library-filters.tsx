"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import clsx from "clsx";

const TYPES = [
  ["ALL", "All"],
  ["GAME", "Games"],
  ["MOVIE", "Movies"],
  ["SERIES", "Series"],
  ["BOOK", "Books"],
  ["MUSIC", "Music"],
  ["MANGA", "Manga"],
];

const RATED = [
  ["ALL", "All"],
  ["RATED", "Rated"],
  ["UNRATED", "Unrated"],
];

export default function LibraryFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const type = params.get("type") ?? "ALL";
  const rated = params.get("rated") ?? "ALL";

  function setFilter(key: string, value: string) {
    const search = new URLSearchParams(params);

    if (value === "ALL")
      search.delete(key);
    else
      search.set(key, value);

    router.replace(`${pathname}?${search.toString()}`);
  }

  return (
    <div className="mb-5 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-center sm:justify-between">

      <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
        {TYPES.map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => setFilter("type", value)}
            className={clsx(
              "flex-shrink-0 rounded-full border px-3 py-1.5 text-sm transition-colors",
              type === value
                ? "border-primary bg-primary/15 text-foreground"
                : "border-border text-foreground-secondary hover:bg-surface hover:text-foreground"
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="flex w-fit gap-1 rounded-full border border-border p-1">
        {RATED.map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => setFilter("rated", value)}
            className={clsx(
              "rounded-full px-3 py-1 text-sm transition-colors",
              rated === value
                ? "bg-primary/15 text-foreground"
                : "text-foreground-secondary hover:text-foreground"
            )}
          >
            {label}
          </button>
        ))}
      </div>

    </div>
  );
}