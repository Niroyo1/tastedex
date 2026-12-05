"use client";

import { ReactNode, useEffect, useRef, useState } from "react";
import { Loader2, Menu, Search } from "lucide-react";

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

interface Props {
  children?: ReactNode;
  onMenu?: () => void;
}

export default function Topbar({ children, onMenu }: Props) {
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
    <>
      <header className="glass flex h-16 items-center justify-between gap-3 border-b border-border px-4 sm:px-6 lg:px-8">

        <button
          type="button"
          onClick={onMenu}
          className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-md text-foreground-secondary hover:bg-surface-hover hover:text-foreground lg:hidden"
        >
          <Menu size={20} />
        </button>

        <div
          ref={containerRef}
          className="relative min-w-0 flex-1 sm:max-w-sm lg:w-96 lg:flex-none"
        >
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-foreground-secondary"
          />

          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onFocus={() => results.length > 0 && setOpen(true)}
            onKeyDown={(event) => {
              if (event.key === "Escape") setOpen(false);
            }}
            placeholder="Search..."
            className="w-full rounded-lg bg-surface pl-10 pr-9 py-2 outline-none border border-border focus:border-primary"
          />

          {loading && (
            <Loader2
              size={16}
              className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-foreground-secondary"
            />
          )}

          {open && (
            <div
              className="
                absolute left-0 right-0 top-full z-50 mt-2
                max-h-96 overflow-y-auto
                rounded-app border border-border bg-surface shadow-2xl
              "
            >
              {results.length === 0 ? (
                <p className="px-4 py-3 text-sm text-foreground-secondary">
                  No results
                </p>
              ) : (
                results.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectResult(item.id)}
                    className="flex w-full items-center gap-3 px-4 py-2 text-left hover:bg-surface-hover"
                  >
                    <div className="h-10 w-8 flex-shrink-0 overflow-hidden rounded bg-surface-hover">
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
                      <p className="text-xs text-foreground-secondary">
                        {TYPE_LABELS[item.media.type] ?? item.media.type}
                      </p>
                    </div>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        <div className="flex flex-shrink-0 items-center gap-3">
          {children}
        </div>

      </header>

      {selectedId && (
        <LibraryDetailModal
          libraryId={selectedId}
          onClose={() => setSelectedId(null)}
        />
      )}
    </>
  );
}