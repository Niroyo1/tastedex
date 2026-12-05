"use client";

import { CSSProperties, useEffect, useState } from "react";
import { X } from "lucide-react";

import AppImage from "@/components/ui/app-image";
import { LibraryItemDetail } from "@/types/library-item";
import { getLibraryItemDetail } from "@/lib/actions/library";
import { getGrade } from "@/lib/constants/grades";
import { getRarity } from "@/lib/constants/rarity";

interface Props {
  libraryId: string;
  onClose: () => void;
}

const TYPE_LABELS: Record<string, string> = {
  GAME: "Game",
  MOVIE: "Movie",
  SERIES: "Series",
  BOOK: "Book",
  MUSIC: "Music artist",
  MANGA: "Manga",
};

function formatDate(date: Date | string) {
  return new Date(date).toLocaleDateString();
}

interface Field {
  label: string;
  value: string;
}

function buildTypeFields(detail: LibraryItemDetail): Field[] {
  const fields: Field[] = [];

  switch (detail.type) {
    case "GAME":
      if (detail.media.hoursPlayed != null) {
        fields.push({ label: "Hours played", value: `${detail.media.hoursPlayed} h` });
      }
      if (detail.media.steamAppId != null) {
        fields.push({ label: "Steam App ID", value: String(detail.media.steamAppId) });
      }
      break;

    case "MOVIE":
      if (detail.media.imdbRating != null) {
        fields.push({ label: "IMDb rating", value: `${detail.media.imdbRating.toFixed(1)} / 10` });
      }
      if (detail.media.runtime != null) {
        fields.push({ label: "Runtime", value: `${detail.media.runtime} min` });
      }
      if (detail.media.releaseDate) {
        fields.push({ label: "Release date", value: detail.media.releaseDate });
      }
      break;

    case "SERIES":
      if (detail.media.imdbRating != null) {
        fields.push({ label: "IMDb rating", value: `${detail.media.imdbRating.toFixed(1)} / 10` });
      }
      if (detail.media.seasons != null) {
        fields.push({ label: "Seasons", value: String(detail.media.seasons) });
      }
      if (detail.media.releaseDate) {
        fields.push({ label: "Release date", value: detail.media.releaseDate });
      }
      break;

    case "BOOK":
      if (detail.media.author) {
        fields.push({ label: "Author", value: detail.media.author });
      }
      if (detail.media.pageCount != null) {
        fields.push({ label: "Pages", value: String(detail.media.pageCount) });
      }
      if (detail.media.publisher) {
        fields.push({ label: "Publisher", value: detail.media.publisher });
      }
      if (detail.media.publishedDate) {
        fields.push({ label: "Published", value: detail.media.publishedDate });
      }
      break;

    case "MANGA":
      if (detail.media.author) {
        fields.push({ label: "Author", value: detail.media.author });
      }
      if (detail.media.publicationStatus) {
        fields.push({ label: "Publication status", value: detail.media.publicationStatus });
      }
      if (detail.media.volumes != null) {
        fields.push({ label: "Volumes", value: String(detail.media.volumes) });
      }
      if (detail.media.chapters != null) {
        fields.push({ label: "Chapters", value: String(detail.media.chapters) });
      }
      break;

    case "MUSIC":
      // No extra fields beyond the common ones below — Spotify link is
      // handled separately via getExternalLink.
      break;
  }

  if (detail.media.country) {
    fields.push({ label: "Country", value: detail.media.country });
  }

  fields.push({ label: "Added on", value: formatDate(detail.media.createdAt) });

  return fields;
}

function getExternalLink(
  detail: LibraryItemDetail
): { label: string; url: string } | null {
  switch (detail.type) {
    case "MOVIE":
    case "SERIES":
      return detail.media.imdbUrl
        ? { label: "View on IMDb", url: detail.media.imdbUrl }
        : null;

    case "BOOK":
      return detail.media.openLibraryId
        ? {
            label: "View on Open Library",
            url: `https://openlibrary.org/books/${detail.media.openLibraryId}`,
          }
        : null;

    case "MUSIC":
      return { label: "View on Spotify", url: detail.media.spotifyUrl };

    case "MANGA":
      return detail.media.mangadexId
        ? {
            label: "View on MangaDex",
            url: `https://mangadex.org/title/${detail.media.mangadexId}`,
          }
        : null;

    default:
      return null;
  }
}

export default function LibraryDetailModal({ libraryId, onClose }: Props) {
  const [detail, setDetail] = useState<LibraryItemDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    setLoading(true);

    getLibraryItemDetail(libraryId)
      .then((result) => {
        if (!cancelled) {
          setDetail(result);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setDetail(null);
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [libraryId]);

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    document.addEventListener("keydown", handleKey);

    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose]);

  const link = detail ? getExternalLink(detail) : null;
  const typeFields = detail ? buildTypeFields(detail) : [];
  const grade = detail ? getGrade(detail.score) : null;
  const rarity = getRarity(grade);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        style={
          {
            backgroundImage: rarity.frame,
            "--glow": rarity.glow,
          } as CSSProperties
        }
        className="w-full max-w-2xl rounded-tl-[56px] rounded-tr-3xl rounded-br-3xl rounded-bl-3xl p-[2px] shadow-[0_24px_80px_-20px_var(--glow)]"
      >
        <div className="max-h-[calc(90vh-4px)] overflow-y-auto rounded-tl-[54px] rounded-tr-[22px] rounded-br-[22px] rounded-bl-[22px] bg-surface">
          {loading ? (
            <div className="flex h-64 items-center justify-center text-foreground-secondary">
              Loading...
            </div>
          ) : !detail ? (
            <div className="flex h-64 flex-col items-center justify-center gap-3 text-foreground-secondary">
              <p>Couldn&apos;t load this item.</p>

              <button
                type="button"
                onClick={onClose}
                className="rounded-md border border-border px-4 py-2 text-sm transition-colors hover:bg-surface-hover hover:text-foreground"
              >
                Close
              </button>
            </div>
          ) : (
            <>
              <div className="relative h-40 w-full overflow-hidden sm:h-48">
                {detail.media.hero ? (
                  <AppImage
                    src={detail.media.hero}
                    alt={detail.media.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 672px"
                  />
                ) : (
                  <div
                    className="absolute inset-0"
                    style={{
                      backgroundImage:
                        "linear-gradient(160deg, color-mix(in srgb, var(--aurora-indigo) 70%, black), var(--surface))",
                    }}
                  />
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/30 to-transparent" />

                <button
                  type="button"
                  onClick={onClose}
                  className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur transition-colors hover:bg-black/70"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="relative -mt-14 px-5 pb-6 sm:px-6">
                <div className="flex items-end gap-4">
                  {detail.media.cover && (
                    <div className="relative h-32 w-24 flex-shrink-0 overflow-hidden rounded-xl border-2 border-white/20 shadow-xl sm:h-36 sm:w-28">
                      <AppImage
                        src={detail.media.cover}
                        alt={detail.media.title}
                        fill
                        className="object-cover"
                        sizes="112px"
                      />
                    </div>
                  )}

                  <div className="min-w-0 flex-1 pb-1">
                    <p className="text-xs uppercase tracking-[0.2em] text-foreground-secondary">
                      {TYPE_LABELS[detail.type] ?? detail.type}
                    </p>

                    <h2 className="mt-1 font-display-narrow text-3xl leading-[0.95] sm:text-4xl">
                      {detail.media.title}
                    </h2>
                  </div>

                  <div className="flex-shrink-0 pb-1 text-right">
                    <p className="text-xs uppercase tracking-[0.2em] text-foreground-secondary">
                      Score
                    </p>

                    {grade ? (
                      <span
                        className={`block bg-clip-text font-display-wide text-5xl leading-none text-transparent ${
                          rarity.animated ? "animate-foil" : ""
                        }`}
                        style={{ backgroundImage: rarity.frame }}
                      >
                        {grade}
                      </span>
                    ) : (
                      <span className="block font-display-wide text-5xl leading-none text-foreground-secondary/50">
                        —
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-4 border-t border-border pt-5 text-sm sm:grid-cols-3">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-foreground-secondary">
                      Global position
                    </p>
                    <p className="mt-0.5 font-semibold">
                      {detail.rank != null ? `#${detail.rank}` : "—"}
                    </p>
                  </div>

                  {typeFields.map((field) => (
                    <div key={field.label}>
                      <p className="text-xs uppercase tracking-wider text-foreground-secondary">
                        {field.label}
                      </p>
                      <p className="mt-0.5 font-semibold">{field.value}</p>
                    </div>
                  ))}

                  <div>
                    <p className="text-xs uppercase tracking-wider text-foreground-secondary">
                      Source
                    </p>
                    <p className="mt-0.5 font-semibold">{detail.source}</p>
                  </div>

                  <div>
                    <p className="text-xs uppercase tracking-wider text-foreground-secondary">
                      Last updated
                    </p>
                    <p className="mt-0.5 font-semibold">
                      {formatDate(detail.updatedAt)}
                    </p>
                  </div>
                </div>

                {detail.notes && (
                  <div className="mt-5 border-t border-border pt-5">
                    <p className="text-xs uppercase tracking-wider text-foreground-secondary">
                      Notes
                    </p>
                    <p className="mt-1 text-sm">{detail.notes}</p>
                  </div>
                )}

                {link && (
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-6 block w-full rounded-app bg-iridescent py-3 text-center text-sm font-bold text-background transition-opacity hover:opacity-90"
                  >
                    {link.label}
                  </a>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}