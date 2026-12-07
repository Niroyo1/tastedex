"use client";

import { ReactNode, useEffect, useRef, useState } from "react";
import Link from "next/link";
import clsx from "clsx";
import { Loader2, Search, X } from "lucide-react";

import AppImage from "@/components/ui/app-image";
import LibraryDetailModal from "@/components/library/library-detail-modal";
import { searchLibraryItems } from "@/lib/actions/library";
import { TYPE_LABELS } from "@/lib/constants";
import { LibraryItem } from "@/types/library-item";
import SyncAll from "./sync-all";

interface Props {
  isAdmin: boolean;
  children?: ReactNode;
}

export default function Topbar({ isAdmin, children }: Props) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<LibraryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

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

  useEffect(() => {
    if (searchOpen) inputRef.current?.focus();
  }, [searchOpen]);

  function toggleSearch() {
    if (searchOpen) setQuery("");

    setSearchOpen(!searchOpen);
  }

  function selectResult(id: string) {
    setSelectedId(id);
    setOpen(false);
    setQuery("");
    setSearchOpen(false);
  }

  return (
    <>
      <header className="glass sticky top-0 z-30 border-b border-border">
        <div className="flex h-14 items-center gap-3 px-3 sm:h-16 sm:px-6 lg:px-8">

          <Link
            href="/"
            className={clsx(
              "font-display-wide text-xl text-iridescent sm:text-2xl",
              searchOpen && "hidden sm:block"
            )}
          >
            Tastedex
          </Link>

          <div
            ref={containerRef}
            className={clsx(
              "relative min-w-0 flex-1 sm:mx-4 sm:max-w-md",
              !searchOpen && "hidden sm:block"
            )}
          >
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-foreground-secondary"
            />

            <input
              ref={inputRef}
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
                      <div className="relative h-10 w-8 flex-shrink-0 overflow-hidden rounded bg-surface-hover">
                        {item.media.cover && (
                          <AppImage
                            src={item.media.cover}
                            alt=""
                            fill
                            sizes="32px"
                            className="object-cover"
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

          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={toggleSearch}
              className="flex h-10 w-10 items-center justify-center rounded-md text-foreground-secondary hover:bg-surface-hover hover:text-foreground sm:hidden"
            >
              {searchOpen ? <X size={20} /> : <Search size={20} />}
            </button>

            {isAdmin && <SyncAll />}

            {children}
          </div>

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