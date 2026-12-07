import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import clsx from "clsx";
import { auth } from "@/lib/auth";
import { getPublicProfile } from "@/lib/profile";
import LibraryCard from "@/components/library/library-card";
import ProfileCard from "@/components/profile/profile-card";

interface Props {
  params: Promise<{ handle: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle } = await params;
  const profile = await getPublicProfile(handle);

  if (!profile) {
    return {
      title: "Profile not found",
      robots: { index: false, follow: false },
    };
  }

  return {
    title: `${profile.displayName} (@${profile.handle})`,
    description:
      profile.bio ?? `${profile.displayName}'s top rated on Tastedex`,
    robots: { index: false, follow: false },
  };
}

export default async function PublicProfilePage({ params }: Props) {
  const { handle } = await params;

  const [profile, session] = await Promise.all([
    getPublicProfile(handle),
    auth(),
  ]);

  if (!profile) notFound();

  const signedIn = !!session?.user;

  return (
    <>
      {!signedIn && (
        <header className="glass sticky top-0 z-30 border-b border-border">
          <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:h-16 sm:px-6">
            <Link
              href="/login"
              className="font-display-wide text-xl text-iridescent sm:text-2xl"
            >
              Tastedex
            </Link>

            <Link
              href="/login"
              className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-background transition-opacity hover:opacity-90"
            >
              Sign in
            </Link>
          </div>
        </header>
      )}

      <div
        className={clsx(
          "mx-auto w-full max-w-5xl",
          !signedIn && "px-4 py-6 sm:px-6 sm:py-10"
        )}
      >
        <ProfileCard profile={profile} />

        {profile.top.length > 0 ? (
          <>
            <h2 className="mb-4 mt-10 font-display-wide text-2xl">
              Top {profile.top.length}
            </h2>

            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-4 lg:grid-cols-6">
              {profile.top.map((item, index) => (
                <div key={item.id} className="relative">
                  <span className="pointer-events-none absolute right-1.5 top-1.5 z-10 flex h-6 min-w-6 items-center justify-center rounded-full bg-black/60 px-1.5 text-xs font-bold backdrop-blur">
                    #{index + 1}
                  </span>

                  <LibraryCard item={item} index={index} readOnly />
                </div>
              ))}
            </div>
          </>
        ) : (
          <p className="mt-10 text-center text-foreground-secondary">
            No ratings yet.
          </p>
        )}

        {!signedIn && (
          <div className="mt-12 rounded-app border border-border bg-surface p-6 text-center">
            <p className="font-display-narrow text-2xl">
              Rate games, movies, series, books, music and manga.
            </p>

            <Link
              href="/login"
              className="mt-4 inline-block rounded-md bg-iridescent px-6 py-2.5 font-bold text-background transition-opacity hover:opacity-90"
            >
              Create your own Tastedex
            </Link>
          </div>
        )}
      </div>
    </>
  );
}