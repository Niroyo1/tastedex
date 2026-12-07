import type { CSSProperties } from "react";
import { getGrade, getRarity } from "@/lib/constants";
import type { PublicProfile } from "@/lib/profile";

const TYPE_PLURALS: Record<string, string> = {
  GAME: "games",
  MOVIE: "movies",
  SERIES: "series",
  BOOK: "books",
  MUSIC: "artists",
  MANGA: "manga",
};

function Stat({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <p className="text-xs uppercase tracking-[0.2em] text-foreground-secondary">
        {label}
      </p>

      <div className="mt-1 font-display-wide text-3xl leading-none sm:text-4xl">
        {children}
      </div>
    </div>
  );
}

export default function ProfileCard({ profile }: { profile: PublicProfile }) {
  const { stats } = profile;

  const averageGrade =
    stats.averageScore != null ? getGrade(Math.round(stats.averageScore)) : null;
  const rarity = getRarity(averageGrade);

  const types = Object.entries(stats.byType).sort(
    (a, b) => (b[1] ?? 0) - (a[1] ?? 0)
  );

  return (
    <section
      style={{ "--glow": rarity.glow } as CSSProperties}
      className="relative rounded-tl-[72px] rounded-tr-3xl rounded-br-3xl rounded-bl-3xl shadow-[0_20px_60px_-28px_var(--glow)]"
    >
      <div
        aria-hidden
        style={{ backgroundImage: rarity.frame }}
        className="absolute inset-0 rounded-tl-[72px] rounded-tr-3xl rounded-br-3xl rounded-bl-3xl opacity-50"
      />

      <div className="relative m-px overflow-hidden rounded-tl-[71px] rounded-tr-[23px] rounded-br-[23px] rounded-bl-[23px] bg-background p-6 sm:p-8">
        <div
          aria-hidden
          style={{ backgroundImage: rarity.frame }}
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full opacity-20 blur-3xl"
        />

        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
          <div className="relative h-24 w-24 flex-shrink-0 sm:h-28 sm:w-28">
            <div
              aria-hidden
              style={{ backgroundImage: rarity.frame }}
              className="absolute inset-0 rounded-full opacity-70"
            />

            <div className="absolute inset-[3px] overflow-hidden rounded-full bg-surface">
              {profile.image ? (
                <img
                  src={profile.image}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="flex h-full w-full items-center justify-center font-display-wide text-4xl text-foreground-secondary">
                  {profile.displayName.charAt(0).toUpperCase()}
                </span>
              )}
            </div>
          </div>

          <div className="min-w-0">
            <h1 className="break-words font-display-narrow text-4xl leading-none sm:text-5xl">
              {profile.displayName}
            </h1>

            <p className="mt-1 text-foreground-secondary">@{profile.handle}</p>

            {profile.bio && <p className="mt-3 max-w-prose">{profile.bio}</p>}
          </div>
        </div>

        <div className="relative mt-8 grid grid-cols-3 gap-4 border-t border-border pt-6">
          <Stat label="Rated">{stats.ratedCount}</Stat>

          <Stat label="Average">
            {averageGrade ? (
              <span
                className="bg-clip-text text-transparent"
                style={{ backgroundImage: rarity.frame }}
              >
                {averageGrade}
              </span>
            ) : (
              "—"
            )}
          </Stat>

          <Stat label="S or higher">{stats.sTierCount}</Stat>
        </div>

        {types.length > 0 && (
          <div className="relative mt-5 flex flex-wrap gap-2">
            {types.map(([type, count]) => (
              <span
                key={type}
                className="rounded-full border border-border px-3 py-1 text-sm text-foreground-secondary"
              >
                {count} {TYPE_PLURALS[type] ?? type.toLowerCase()}
              </span>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}