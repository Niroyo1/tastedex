"use client";

import { CSSProperties, useEffect, useState, useTransition } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionStyle,
} from "motion/react";
import {
  Book,
  BookOpenText,
  Check,
  EyeOff,
  Film,
  Gamepad2,
  Music,
  Tv,
} from "lucide-react";

import AppImage from "@/components/ui/app-image";
import { LibraryItem } from "@/types/library-item";
import {
  ignoreLibraryItem,
  updateCountry,
  updateScore,
} from "@/lib/actions/update";
import { getGrade, getRarity, getScoreFromGrade } from "@/lib/constants";
import { CountryEditor, GradeEditor } from "./card-editors";
import LibraryDetailModal from "./library-detail-modal";

interface Props {
  item: LibraryItem;
  onIgnored?: (id: string) => void;
  isAdmin?: boolean;
  index?: number;
  readOnly?: boolean;
}

const SPARKLES = [
  { left: "72%", top: "14%", delay: 0, size: 5 },
  { left: "28%", top: "36%", delay: 0.8, size: 3.5 },
  { left: "62%", top: "52%", delay: 1.6, size: 4.5 },
  { left: "16%", top: "20%", delay: 2.2, size: 3 },
  { left: "78%", top: "38%", delay: 1.1, size: 4 },
];

function getCountryFlagUrl(countryCode: string | null | undefined) {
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

export default function LibraryCard({
  item,
  onIgnored,
  isAdmin,
  index = 0,
  readOnly = false,
}: Props) {
  const [editingGrade, setEditingGrade] = useState(false);
  const [editingCountry, setEditingCountry] = useState(false);
  const [viewingDetail, setViewingDetail] = useState(false);

  const [selectedGrade, setSelectedGrade] = useState(getGrade(item.score));
  const [country, setCountry] = useState(
    item.media.country?.toUpperCase() ?? ""
  );
  const [cover, setCover] = useState(item.media.cover);

  const [pending, startTransition] = useTransition();
  const [confirmingIgnore, setConfirmingIgnore] = useState(false);

  useEffect(() => {
    if (!confirmingIgnore) return;

    const timeout = setTimeout(() => setConfirmingIgnore(false), 3000);

    return () => clearTimeout(timeout);
  }, [confirmingIgnore]);

  const reduceMotion = useReducedMotion();
  const rarity = getRarity(selectedGrade);
  const globalGrade =
    item.avgScore != null && item.ratingCount > 0
      ? getGrade(Math.round(item.avgScore))
      : null;
  const Icon = getMediaIcon(item.media.type);
  const flagUrl = getCountryFlagUrl(country);
  const canEditCountry = !!isAdmin && !readOnly;

  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);

  const rotateY = useSpring(useTransform(mx, [0, 1], [-12, 12]), {
    stiffness: 220,
    damping: 22,
  });

  const rotateX = useSpring(useTransform(my, [0, 1], [12, -12]), {
    stiffness: 220,
    damping: 22,
  });

  const spotX = useTransform(mx, (value) => value * 100);
  const spotY = useTransform(my, (value) => value * 100);

  const spotlight = useMotionTemplate`radial-gradient(circle at ${spotX}% ${spotY}%, rgba(255,255,255,0.5), transparent 45%)`;
  const stripePosition = useMotionTemplate`${spotX}% 50%`;

  function handleMove(event: React.PointerEvent<HTMLElement>) {
    if (reduceMotion) return;

    const rect = event.currentTarget.getBoundingClientRect();

    mx.set((event.clientX - rect.left) / rect.width);
    my.set((event.clientY - rect.top) / rect.height);
  }

  function handleLeave() {
    mx.set(0.5);
    my.set(0.5);
  }

  function saveGrade(grade: string | null) {
    const previous = selectedGrade;

    setSelectedGrade(grade);
    setEditingGrade(false);

    startTransition(async () => {
      try {
        await updateScore(item.id, grade ? getScoreFromGrade(grade) : null);
      } catch {
        setSelectedGrade(previous);
      }
    });
  }

  function saveCountry(value: string) {
    const previous = country;

    setCountry(value);
    setEditingCountry(false);

    startTransition(async () => {
      try {
        await updateCountry(item.id, value || null);
      } catch {
        setCountry(previous);
      }
    });
  }

  const flag = flagUrl ? (
    <img
      src={flagUrl}
      alt={country}
      title={country}
      loading="lazy"
      decoding="async"
      className="h-[max(12px,5cqw)] w-[max(18px,7.5cqw)] rounded-sm object-cover"
    />
  ) : canEditCountry ? (
    <span className="text-xs text-white/50">-</span>
  ) : null;

  const gradeLabel = selectedGrade ? (
    <span
      className={`block bg-clip-text font-display-wide text-[max(20px,15cqw)] leading-none text-transparent ${
        rarity.animated ? "animate-foil" : ""
      }`}
      style={{ backgroundImage: rarity.frame }}
    >
      {selectedGrade}
    </span>
  ) : (
    <span className="block font-display-wide text-[max(20px,15cqw)] leading-none text-white/50">
      —
    </span>
  );

  return (
    <>
      <article
        onClick={() => {
          if (!readOnly) setViewingDetail(true);
        }}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        style={{ animationDelay: `${(index % 12) * 40}ms` }}
        className={`animate-card-in @container group min-w-0 ${
          readOnly ? "" : "cursor-pointer"
        }`}
      >
        <motion.div
          whileHover={reduceMotion ? undefined : { y: -6 }}
          transition={{ type: "spring", stiffness: 300, damping: 24 }}
          style={
            reduceMotion
              ? undefined
              : { rotateX, rotateY, transformPerspective: 900 }
          }
        >
          <div
            style={{ "--glow": rarity.glow } as CSSProperties}
            className="relative aspect-[2/3] rounded-tl-[24cqw] rounded-tr-[9cqw] rounded-br-[9cqw] rounded-bl-[9cqw] shadow-[0_8px_24px_-16px_var(--glow)] transition-shadow duration-300 group-hover:shadow-[0_14px_36px_-14px_var(--glow)]"
          >
            <div
              aria-hidden
              style={{ backgroundImage: rarity.frame }}
              className={`absolute inset-0 rounded-tl-[24cqw] rounded-tr-[9cqw] rounded-br-[9cqw] rounded-bl-[9cqw] opacity-45 transition-opacity duration-300 group-hover:opacity-80 ${
                rarity.animated ? "animate-foil" : ""
              }`}
            />

            <div className="absolute inset-px isolate overflow-hidden rounded-tl-[24cqw] rounded-tr-[9cqw] rounded-br-[9cqw] rounded-bl-[9cqw] bg-background">
              {cover ? (
                <AppImage
                  src={cover}
                  alt={item.media.title}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                  sizes="(max-width: 640px) 25vw, (max-width: 1024px) 28vw, 14vw"
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-foreground-secondary">
                  No image
                </div>
              )}

              <div className="absolute left-[8cqw] top-[8cqw] flex items-center gap-[2cqw]">
                <div className="flex size-[max(26px,10cqw)] items-center justify-center rounded-full bg-black/55 backdrop-blur @max-[7.5rem]:hidden">
                  <Icon size={14} />
                </div>

                {!readOnly && (
                  <button
                    type="button"
                    title={confirmingIgnore ? "Click again to hide" : "Ignore"}
                    disabled={pending}
                    onClick={(event) => {
                      event.stopPropagation();

                      if (!confirmingIgnore) {
                        setConfirmingIgnore(true);
                        return;
                      }

                      setConfirmingIgnore(false);

                      startTransition(async () => {
                        try {
                          await ignoreLibraryItem(item.id);
                          onIgnored?.(item.id);
                        } catch {}
                      });
                    }}
                    className={`flex size-[max(26px,10cqw)] items-center justify-center rounded-full text-white backdrop-blur transition-all ${
                      confirmingIgnore
                        ? "bg-danger opacity-100"
                        : "bg-black/55 opacity-0 hover:bg-danger group-hover:opacity-100 pointer-coarse:opacity-100"
                    }`}
                  >
                    {confirmingIgnore ? <Check size={14} /> : <EyeOff size={14} />}
                  </button>
                )}
              </div>

              <div className="absolute inset-x-0 bottom-0 flex flex-col gap-[2cqw] bg-gradient-to-t from-black/90 via-black/55 to-transparent pb-[7cqw] pl-[8cqw] pr-[8cqw] pt-[22cqw]">
                <h3 className="line-clamp-2 font-display-narrow text-[max(14px,10cqw)] leading-[0.95] @max-[7.5rem]:text-[11px]">
                  {item.media.title}
                </h3>

                <div className="h-px bg-white/40 @max-[7.5rem]:hidden" />

                <div className="flex items-end justify-between gap-[2cqw]">
                  <div className="flex min-w-0 flex-col gap-[1.5cqw] @max-[7.5rem]:hidden">
                    {canEditCountry ? (
                      <button
                        type="button"
                        disabled={pending}
                        title="Edit country"
                        onClick={(event) => {
                          event.stopPropagation();
                          setEditingCountry(true);
                        }}
                        className="flex w-fit items-center transition-transform hover:scale-110 disabled:opacity-50"
                      >
                        {flag}
                      </button>
                    ) : (
                      flag
                    )}

                    <span className="truncate text-[max(9px,4.6cqw)] uppercase tracking-wider text-white/70">
                      {item.media.secondaryInfo ?? ""}
                    </span>
                  </div>

                  <div className="ml-auto flex flex-col items-end">
                    {globalGrade && (
                      <span className="text-[max(8px,3.8cqw)] uppercase tracking-wider text-white/60">
                        Global {globalGrade}
                      </span>
                    )}

                    {readOnly ? (
                      <div className="-mr-[2cqw] px-[2cqw] py-[1cqw]">
                        {gradeLabel}
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={pending}
                        title="Edit rating"
                        onClick={(event) => {
                          event.stopPropagation();
                          setEditingGrade(true);
                        }}
                        className="-mr-[2cqw] rounded-md px-[2cqw] py-[1cqw] transition-transform hover:scale-110"
                      >
                        {gradeLabel}
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {rarity.foil > 0 && (
                <>
                  <motion.div
                    aria-hidden
                    className="pointer-events-none absolute inset-0 opacity-0 mix-blend-overlay transition-opacity duration-300 group-hover:opacity-[var(--foil)]"
                    style={{ backgroundImage: spotlight, "--foil": rarity.foil } as MotionStyle}
                  />

                  <motion.div
                    aria-hidden
                    className="pointer-events-none absolute inset-0 opacity-0 mix-blend-color-dodge transition-opacity duration-300 group-hover:opacity-[var(--foil)]"
                    style={{
                      backgroundImage:
                        "linear-gradient(115deg, transparent 25%, rgba(255,255,255,0.5) 35%, rgba(120,210,255,0.5) 42%, rgba(255,130,210,0.5) 50%, rgba(255,230,140,0.5) 58%, transparent 68%)",
                      backgroundSize: "260% 260%",
                      backgroundPosition: stripePosition,
                      "--foil": rarity.foil * 0.6,
                    } as MotionStyle}
                  />
                </>
              )}

              {rarity.sparkles && (
                <div aria-hidden className="pointer-events-none absolute inset-0">
                  {SPARKLES.map((sparkle) => (
                    <span
                      key={sparkle.left + sparkle.top}
                      className="animate-twinkle absolute text-white"
                      style={{
                        left: sparkle.left,
                        top: sparkle.top,
                        fontSize: `max(8px, ${sparkle.size}cqw)`,
                        animationDelay: `${sparkle.delay}s`,
                      }}
                    >
                      ✦
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </article>

      {editingGrade && (
        <GradeEditor
          title={item.media.title}
          selected={selectedGrade}
          pending={pending}
          onSelect={saveGrade}
          onClose={() => setEditingGrade(false)}
        />
      )}

      {editingCountry && (
        <CountryEditor
          title={item.media.title}
          initial={country}
          pending={pending}
          onSave={saveCountry}
          onClose={() => setEditingCountry(false)}
        />
      )}

      {viewingDetail && (
        <LibraryDetailModal
          libraryId={item.id}
          onCoverChange={setCover}
          onClose={() => setViewingDetail(false)}
        />
      )}
    </>
  );
}