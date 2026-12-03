"use client";

import { ReactNode, useEffect, useRef, useState } from "react";
import { Loader2, Search } from "lucide-react";

import { LibraryItem } from "@/types/library-item";
import { searchLibraryItems } from "@/lib/actions/library";
import LibraryDetailModal from "@/components/library/library-detail-modal";

const TYPE_LABELS: Record<string, string> = {
  GAME: "Game",
  MOVIE: "Movie",
  SERIES: "Series",
  BOOK: "Book",
  MUSIC: "Music artist",
  MANGA: "Manga",
};

export default function Topbar({ children }: { children?: ReactNode }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<LibraryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setOpen(false);
      setLoading(false);
      return;
    }

    setLoading(true);

    const timeout = setTimeout(async () => {
      const items = await searchLibraryItems(query.trim());

      setResults(items);
      setOpen(true);
      setLoading(false);
    }, 300);

    return () => clearTimeout(timeout);
  }, [query]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function selectResult(id: string) {
    setSelectedId(id);
    setOpen(false);
    setQuery("");
  }

  return (
    <header className="h-16 border-b border-zinc-800 bg-zinc-950 px-8 flex items-center justify-between">

      <div ref={containerRef} className="relative w-96">
        <Search
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
        />

        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onFocus={() => results.length > 0 && setOpen(true)}
          onKeyDown={(event) => {
            if (event.key === "Escape") setOpen(false);
          }}
          placeholder="Search..."
          className="w-full rounded-lg bg-zinc-900 pl-10 pr-9 py-2 outline-none border border-zinc-800 focus:border-zinc-600"
        />

        {loading && (
          <Loader2
            size={16}
            className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-zinc-500"
          />
        )}

        {open && (
          <div
            className="
              absolute left-0 right-0 top-full z-50 mt-2
              max-h-96 overflow-y-auto
              rounded-lg border border-zinc-800 bg-zinc-900 shadow-2xl
            "
          >
            {results.length === 0 ? (
              <p className="px-4 py-3 text-sm text-zinc-500">
                No results
              </p>
            ) : (
              results.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectResult(item.id)}
                  className="flex w-full items-center gap-3 px-4 py-2 text-left hover:bg-zinc-800"
                >
                  <div className="h-10 w-8 flex-shrink-0 overflow-hidden rounded bg-zinc-800">
                    {item.media.cover && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.media.cover}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {item.media.title}
                    </p>
                    <p className="text-xs text-zinc-500">
                      {TYPE_LABELS[item.media.type] ?? item.media.type}
                    </p>
                  </div>
                </button>
              ))
            )}
          </div>
        )}
      </div>

      <div className="flex items-center gap-3">
        {children}
      </div>

      {selectedId && (
        <LibraryDetailModal
          libraryId={selectedId}
          onClose={() => setSelectedId(null)}
        />
      )}
    </header>
  );
}