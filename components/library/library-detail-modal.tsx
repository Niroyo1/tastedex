"use client";

import { CSSProperties, useEffect, useState, useTransition } from "react";
import { Pencil, X } from "lucide-react";

import AppImage from "@/components/ui/app-image";
import { LibraryItemDetail } from "@/types/library-item";
import { getLibraryItemDetail } from "@/lib/actions/library";
import { updatePoster } from "@/lib/actions/update";
import { getGrade, getRarity, TYPE_LABELS } from "@/lib/constants";
import { PosterEditor } from "./card-editors";

interface Props {
  libraryId: string;
  onClose: () => void;
  onCoverChange?: (cover: string | null) => void;
}

function formatDate(date: Date | string) {
  return new Date(date).toLocaleDateString();
}

interface Field {
  label: string;
  value: string;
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

export default function LibraryDetailModal({
  libraryId,
  onClose,
  onCoverChange,
}: Props) {
  const [detail, setDetail] = useState<LibraryItemDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [editingPoster, setEditingPoster] = useState(false);
  const [posterError, setPosterError] = useState<string | null>(null);
  const [savingPoster, startSavingPoster] = useTransition();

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
      if (event.key === "Escape" && !editingPoster) onClose();
    }

    document.addEventListener("keydown", handleKey);

    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose, editingPoster]);

  function savePoster(url: string | null) {
    setPosterError(null);

    startSavingPoster(async () => {
      try {
        const result = await updatePoster(libraryId, url);

        if (!result.ok) {
          setPosterError(result.error);
          return;
        }

        setDetail((current) =>
          current
            ? ({
                ...current,
                customCover: result.customCover,
                media: { ...current.media, cover: result.cover },
              } as LibraryItemDetail)
            : current
        );

        onCoverChange?.(result.cover);
        setEditingPoster(false);
      } catch {
        setPosterError("Something went wrong. Please try again.");
      }
    });
  }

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
                  {(detail.media.cover || detail.canEditPoster) && (
                    <div className="relative h-32 w-24 flex-shrink-0 overflow-hidden rounded-xl border-2 border-white/20 bg-surface-hover shadow-xl sm:h-36 sm:w-28">
                      {detail.media.cover && (
                        <AppImage
                          src={detail.media.cover}
                          alt={detail.media.title}
                          fill
                          className="object-cover"
                          sizes="112px"
                        />
                      )}

                      {detail.canEditPoster && (
                        <button
                          type="button"
                          title="Edit poster"
                          onClick={() => setEditingPoster(true)}
                          className="absolute bottom-1 right-1 flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur transition-colors hover:bg-black/80"
                        >
                          <Pencil size={13} />
                        </button>
                      )}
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

                    {detail.avgScore != null && detail.ratingCount > 0 && (
                      <p className="mt-1 text-xs text-foreground-secondary">
                        Global {getGrade(Math.round(detail.avgScore))} ·{" "}
                        {detail.ratingCount}{" "}
                        {detail.ratingCount === 1 ? "rating" : "ratings"}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-4 border-t border-border pt-5 text-sm sm:grid-cols-3">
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

      {editingPoster && detail && (
        <PosterEditor
          title={detail.media.title}
          initial={detail.customCover}
          error={posterError}
          pending={savingPoster}
          onSave={savePoster}
          onClose={() => {
            setPosterError(null);
            setEditingPoster(false);
          }}
        />
      )}
    </div>
  );
}