"use client";

import { useState, useTransition } from "react";
import {
  EyeOff,
  X,
  Gamepad2,
  Film,
  Tv,
  Music,
  Book,
  BookOpenText,
} from "lucide-react";

import AppImage from "@/components/ui/app-image";
import { LibraryItem } from "@/types/library-item";
import {
  ignoreLibraryItem,
  updateCountry,
  updateRank,
  updateScore,
} from "@/lib/actions/update";
import LibraryDetailModal from "./library-detail-modal";
import { grades } from "../../lib/constants/grades"

interface Props {
  item: LibraryItem;
  onIgnored?: (id: string) => void;
  isAdmin?: boolean;
}

function getGrade(score: number | null) {
  if (score === null) return null;

  return (
    grades.find(
      (grade) =>
        score >= grade.min &&
        score <= grade.max
    )?.label ?? null
  );
}

function getScoreFromGrade(grade: string) {
  return (
    grades.find((item) => item.label === grade)?.min ??
    null
  );
}

function getCountryFlagUrl(
  countryCode: string | null | undefined
) {
  if (!countryCode || countryCode.length !== 2) {
    return null;
  }

  return `https://flagcdn.com/w40/${countryCode.toLowerCase()}.png`;
}

function getMediaIcon(type: string) {
  switch (type) {
    case "GAME":
      return Gamepad2;

    case "MOVIE":
      return Film;

    case "SERIES":
      return Tv;

    case "MUSIC":
      return Music;

    case "BOOK":
      return Book;

    case "MANGA":
      return BookOpenText;

    default:
      return Film;
  }
}

export default function LibraryCard({ item, onIgnored, isAdmin }: Props) {
  const [editing, setEditing] = useState(false);
  const [editingCountry, setEditingCountry] = useState(false);
  const [editingRank, setEditingRank] = useState(false);
  const [viewingDetail, setViewingDetail] = useState(false);

  const [selectedGrade, setSelectedGrade] = useState(
    getGrade(item.score)
  );

  const [rank, setRankState] = useState(item.rank);
  const [rankInput, setRankInput] = useState(
    item.rank != null ? String(item.rank) : ""
  );

  const [country, setCountry] = useState(
    item.media.country?.toUpperCase() ?? ""
  );

  const [countryInput, setCountryInput] = useState(
    item.media.country?.toUpperCase() ?? ""
  );

  const [pending, startTransition] = useTransition();

  function saveGrade(grade: string | null) {
    const score = grade
      ? getScoreFromGrade(grade)
      : null;

    setSelectedGrade(grade);
    setEditing(false);

    startTransition(async () => {
      await updateScore(item.id, score);
    });
  }

  function openRankEditor() {
    setRankInput(rank != null ? String(rank) : "");
    setEditingRank(true);
  }

  function saveRank() {
    const trimmed = rankInput.trim();
    const value = trimmed === "" ? null : parseInt(trimmed, 10);

    if (value !== null && (!Number.isFinite(value) || value < 1)) {
      return;
    }

    setRankState(value);
    setEditingRank(false);

    startTransition(async () => {
      await updateRank(item.id, value);
    });
  }

  function openCountryEditor() {
    setCountryInput(country);
    setEditingCountry(true);
  }

  function saveCountry() {
    const value = countryInput.trim().toUpperCase();

    if (value !== "" && !/^[A-Z]{2}$/.test(value)) {
      return;
    }

    const newCountry = value || "";

    setCountry(newCountry);
    setEditingCountry(false);

    startTransition(async () => {
      await updateCountry(item.id, newCountry || null);
    });
  }

  return (
    <>
      <article
        onClick={() => setViewingDetail(true)}
        className="group min-w-0 cursor-pointer overflow-hidden rounded-app border border-border bg-surface transition-all duration-200 hover:-translate-y-1 hover:border-primary/40"
      >

        <div className="relative aspect-[2/3] overflow-hidden">

          {item.media.cover ? (
            <AppImage
              src={item.media.cover}
              alt={item.media.title}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              sizes="12vw"
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-background text-foreground-secondary">
              No image
            </div>
          )}

          <div className="absolute inset-x-0 top-0 flex items-center justify-between p-3">

            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-black/70">
              {(() => {
                const Icon = getMediaIcon(
                  item.media.type
                );

                return <Icon size={16} />;
              })()}
            </div>

            <button
              type="button"
              title="Ignore"
              disabled={pending}
              onClick={(event) => {
                event.stopPropagation();
                startTransition(async () => {
                  await ignoreLibraryItem(item.id);
                  onIgnored?.(item.id);
                });
              }}
              className="
                flex h-8 w-8
                items-center justify-center
                rounded-md
                bg-black/70
                text-white
                opacity-0
                transition-all
                hover:bg-danger
                group-hover:opacity-100
              "
            >
              <EyeOff size={15} />
            </button>

          </div>
          
          {/*
          <button
            type="button"
            disabled={pending}
            onClick={(event) => {
              event.stopPropagation();
              openRankEditor();
            }}
            title="Click para editar posición global"
            className="
              absolute
              bottom-3
              left-3
              flex
              h-8
              min-w-8
              items-center
              justify-center
              gap-1
              rounded-md
              bg-black/70
              px-2
              text-sm
              font-bold
              text-white
              backdrop-blur
              transition-transform
              hover:scale-105
              disabled:opacity-50
            "
          >
            {rank != null ? `#${rank}` : "—"}
          </button>
          */}
          
        </div>

        <div className="p-4">

          <h3 className="truncate text-lg font-semibold">
            {item.media.title}
          </h3>

          <div className="mt-3 flex items-center justify-between">

             <button
              type="button"
              disabled={pending || !isAdmin}
              onClick={(event) => {
                event.stopPropagation();
                openCountryEditor();
              }}
              title="Click para editar país"
              className="
                flex
                h-6
                min-w-5
                items-center
                justify-center
                rounded-sm
                transition-all
                hover:scale-110
                disabled:opacity-50
              "
            >
              {getCountryFlagUrl(country) ? (
                <img
                  src={getCountryFlagUrl(country)!}
                  alt={country}
                  title={country}
                  loading="lazy"
                  decoding="async"
                  className="h-3 w-5 rounded-sm object-cover"
                />
              ) : (
                <span className="text-xs text-foreground-secondary">
                  -
                </span>
              )}
            </button>

            <button
              type="button"
              disabled={pending}
              onClick={(event) => {
                event.stopPropagation();
                setEditing(true);
              }}
              title="Click para editar"
              className="
                flex
                h-9
                min-w-12
                items-center
                justify-center
                rounded-md
                border
                border-border
                bg-background
                px-3
                text-lg
                font-bold
                transition-all
                hover:border-primary
                hover:bg-surface-hover
              "
            >
              {selectedGrade ?? "—"}
            </button>

          </div>

        </div>

      </article>

      {editing && (
        <div
          className="
            fixed
            inset-0
            z-50
            flex
            items-center
            justify-center
            bg-black/70
            p-4
            backdrop-blur-sm
          "
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setEditing(false);
            }
          }}
        >

          <div className="w-full max-w-md rounded-app border border-border bg-surface p-6 shadow-2xl">

            <div className="mb-6 flex items-start justify-between">

              <div>
                <p className="text-sm text-foreground-secondary">
                  Your rating
                </p>

                <h2 className="mt-1 text-2xl font-bold">
                  {item.media.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setEditing(false)}
                className="
                  flex h-9 w-9
                  items-center justify-center
                  rounded-md
                  text-foreground-secondary
                  hover:bg-surface-hover
                  hover:text-foreground
                "
              >
                <X size={18} />
              </button>

            </div>

            <div className="grid grid-cols-3 gap-3">

              {grades.map((grade) => (
                <button
                  key={grade.label}
                  type="button"
                  disabled={pending}
                  onClick={() => saveGrade(grade.label)}
                  className={`
                    flex
                    h-20
                    flex-col
                    items-center
                    justify-center
                    rounded-app
                    border
                    transition-all
                    ${
                      selectedGrade === grade.label
                        ? "border-primary bg-primary/15 text-primary"
                        : "border-border bg-background hover:border-primary/50 hover:bg-surface-hover"
                    }
                  `}
                >

                  <span className="text-2xl font-bold">
                    {grade.label}
                  </span>

                  <span className="mt-1 text-xs text-foreground-secondary">
                    {grade.min}–{grade.max}
                  </span>

                </button>
              ))}

            </div>

            <button
              type="button"
              onClick={() => saveGrade(null)}
              disabled={pending}
              className="
                mt-4
                w-full
                rounded-md
                border
                border-border
                py-2
                text-sm
                text-foreground-secondary
                transition-colors
                hover:bg-background
                hover:text-foreground
              "
            >
              Remove rating
            </button>

          </div>

        </div>
      )}

      {editingRank && (
        <div
          className="
            fixed
            inset-0
            z-50
            flex
            items-center
            justify-center
            bg-black/70
            p-4
            backdrop-blur-sm
          "
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setEditingRank(false);
            }
          }}
        >

          <div className="w-full max-w-md rounded-app border border-border bg-surface p-6 shadow-2xl">

            <div className="mb-6 flex items-start justify-between">

              <div>
                <p className="text-sm text-foreground-secondary">
                  Global position
                </p>

                <h2 className="mt-1 text-2xl font-bold">
                  {item.media.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setEditingRank(false)}
                className="
                  flex h-9 w-9
                  items-center justify-center
                  rounded-md
                  text-foreground-secondary
                  hover:bg-surface-hover
                  hover:text-foreground
                "
              >
                <X size={18} />
              </button>

            </div>

            <input
              autoFocus
              type="number"
              min={1}
              inputMode="numeric"
              value={rankInput}
              onChange={(event) =>
                setRankInput(event.target.value.replace(/[^0-9]/g, ""))
              }
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  saveRank();
                }

                if (event.key === "Escape") {
                  setEditingRank(false);
                }
              }}
              placeholder="1"
              className="
                w-full
                rounded-md
                border
                border-border
                bg-background
                px-4
                py-3
                text-center
                text-2xl
                font-bold
                outline-none
                transition-colors
                focus:border-primary
              "
            />

            <p className="mt-2 text-center text-xs text-foreground-secondary">
              1 = favorite thing overall. Everything in between shifts to make room.
            </p>

            <button
              type="button"
              disabled={pending}
              onClick={saveRank}
              className="
                mt-4
                w-full
                rounded-md
                bg-primary
                py-3
                font-semibold
                text-background
                transition-opacity
                hover:opacity-90
                disabled:cursor-not-allowed
                disabled:opacity-50
              "
            >
              Save position
            </button>

            <button
              type="button"
              disabled={pending}
              onClick={() => {
                setRankInput("");
                setRankState(null);
                setEditingRank(false);

                startTransition(async () => {
                  await updateRank(item.id, null);
                });
              }}
              className="
                mt-2
                w-full
                rounded-md
                border
                border-border
                py-2
                text-sm
                text-foreground-secondary
                transition-colors
                hover:bg-background
                hover:text-foreground
              "
            >
              Remove position
            </button>

          </div>

        </div>
      )}

      {editingCountry && (
        <div
          className="
            fixed
            inset-0
            z-50
            flex
            items-center
            justify-center
            bg-black/70
            p-4
            backdrop-blur-sm
          "
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setEditingCountry(false);
            }
          }}
        >

          <div className="w-full max-w-md rounded-app border border-border bg-surface p-6 shadow-2xl">

            <div className="mb-6 flex items-start justify-between">

              <div>
                <p className="text-sm text-foreground-secondary">
                  Country
                </p>

                <h2 className="mt-1 text-2xl font-bold">
                  {item.media.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setEditingCountry(false)}
                className="
                  flex h-9 w-9
                  items-center justify-center
                  rounded-md
                  text-foreground-secondary
                  hover:bg-surface-hover
                  hover:text-foreground
                "
              >
                <X size={18} />
              </button>

            </div>

            <input
              autoFocus
              type="text"
              maxLength={2}
              value={countryInput}
              onChange={(event) =>
                setCountryInput(
                  event.target.value
                    .replace(/[^a-zA-Z]/g, "")
                    .toUpperCase()
                )
              }
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  saveCountry();
                }

                if (event.key === "Escape") {
                  setEditingCountry(false);
                }
              }}
              placeholder="US"
              className="
                w-full
                rounded-md
                border
                border-border
                bg-background
                px-4
                py-3
                text-center
                text-2xl
                font-bold
                uppercase
                outline-none
                transition-colors
                focus:border-primary
              "
            />

            <p className="mt-2 text-center text-xs text-foreground-secondary">
              ISO 3166-1 alpha-2
            </p>

            <button
              type="button"
              disabled={
                pending ||
                (countryInput !== "" &&
                  !/^[A-Z]{2}$/.test(
                    countryInput
                  ))
              }
              onClick={saveCountry}
              className="
                mt-4
                w-full
                rounded-md
                bg-primary
                py-3
                font-semibold
                text-background
                transition-opacity
                hover:opacity-90
                disabled:cursor-not-allowed
                disabled:opacity-50
              "
            >
              Save country
            </button>

            <button
              type="button"
              disabled={pending}
              onClick={() => {
                setCountryInput("");
                setCountry("");
                setEditingCountry(false);

                startTransition(async () => {
                  await updateCountry(item.id, null);
                });
              }}
              className="
                mt-2
                w-full
                rounded-md
                border
                border-border
                py-2
                text-sm
                text-foreground-secondary
                transition-colors
                hover:bg-background
                hover:text-foreground
              "
            >
              Remove country
            </button>

          </div>

        </div>
      )}

      {viewingDetail && (
        <LibraryDetailModal
          libraryId={item.id}
          onClose={() => setViewingDetail(false)}
        />
      )}
    </>
  );
}