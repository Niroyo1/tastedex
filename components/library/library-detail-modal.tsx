"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";

import AppImage from "@/components/ui/app-image";
import { LibraryItemDetail } from "@/types/library-item";
import { getLibraryItemDetail } from "@/lib/actions/library";
import { grades } from "../../lib/constants/grades"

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


function getGrade(score: number): string {
  return grades.find(
    (grade) => score >= grade.min && score <= grade.max
  )?.label ?? "";
}

// Every field is schema-driven: only shown if the column actually has a
// value, and only the columns that exist on that specific media table.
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

    getLibraryItemDetail(libraryId).then((result) => {
      if (!cancelled) {
        setDetail(result);
        setLoading(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [libraryId]);

  const link = detail ? getExternalLink(detail) : null;
  const typeFields = detail ? buildTypeFields(detail) : [];

  return (
    <div
      className="
        fixed inset-0 z-50 flex items-center justify-center
        bg-black/70 p-4 backdrop-blur-sm
      "
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lvh overflow-hidden rounded-app border border-border bg-surface shadow-2xl">
        {loading || !detail ? (
          <div className="flex h-64 items-center justify-center text-foreground-secondary">
            Loading...
          </div>
        ) : (
          <>
            {detail.media.hero && (
              <div className="relative h-40 w-full overflow-hidden">
                <AppImage
                  src={detail.media.hero}
                  alt={detail.media.title}
                  fill
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-surface via-transparent to-transparent" />
              </div>
            )}

            <div className="p-6">
              <div className="mb-4 flex items-start justify-between gap-4">
                <div className="flex gap-4">
                  {detail.media.cover && (
                    <div className="relative h-28 w-20 flex-shrink-0 overflow-hidden rounded-md">
                      <AppImage
                        src={detail.media.cover}
                        alt={detail.media.title}
                        fill
                        className="object-cover"
                      />
                    </div>
                  )}

                  <div>
                    <h2 className="text-2xl font-bold">
                      {detail.media.title}
                    </h2>
                    <p className="mt-1 text-sm text-foreground-secondary">
                      {TYPE_LABELS[detail.type] ?? detail.type}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  className="
                    flex h-9 w-9 flex-shrink-0
                    items-center justify-center
                    rounded-md
                    text-foreground-secondary
                    hover:bg-surface-hover hover:text-foreground
                  "
                >
                  <X size={18} />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-x-4 gap-y-3 border-t border-border pt-4 text-sm">
                <div>
                  <p className="text-foreground-secondary">Score</p>
                  <p className="font-semibold">
                    {detail.score != null ? getGrade(detail.score) : "Unrated"}
                  </p>
                </div>

                <div>
                  <p className="text-foreground-secondary">Global position</p>
                  <p className="font-semibold">
                    {detail.rank != null ? `#${detail.rank}` : "—"}
                  </p>
                </div>

                {typeFields.map((field) => (
                  <div key={field.label}>
                    <p className="text-foreground-secondary">{field.label}</p>
                    <p className="font-semibold">{field.value}</p>
                  </div>
                ))}

                <div>
                  <p className="text-foreground-secondary">Source</p>
                  <p className="font-semibold">{detail.source}</p>
                </div>

                <div>
                  <p className="text-foreground-secondary">Last updated</p>
                  <p className="font-semibold">
                    {formatDate(detail.updatedAt)}
                  </p>
                </div>
              </div>

              {detail.notes && (
                <div className="mt-4 border-t border-border pt-4">
                  <p className="text-sm text-foreground-secondary">Notes</p>
                  <p className="mt-1 text-sm">{detail.notes}</p>
                </div>
              )}

              {link && (
                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="
                    mt-4 block w-full rounded-md border border-border py-2
                    text-center text-sm font-semibold text-foreground-secondary
                    transition-colors hover:bg-background hover:text-foreground
                  "
                >
                  {link.label}
                </a>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}