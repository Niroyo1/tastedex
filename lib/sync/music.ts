import "server-only";
import { LibrarySource, MediaType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { readCsv } from "./shared";

const SPOTIFY_API_URL = "https://api.spotify.com/v1";
const SPOTIFY_TOKEN_URL = "https://accounts.spotify.com/api/token";

interface MusicArtist {
  name: string;
  spotifyUrl: string;
  spotifyId: string;
  country: string | null;
}

let accessToken: string | null = null;
let tokenExpiresAt = 0;

async function getAccessToken(): Promise<string> {
  if (accessToken && Date.now() < tokenExpiresAt) {
    return accessToken;
  }

  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error("SPOTIFY_CLIENT_ID or SPOTIFY_CLIENT_SECRET is missing");
  }

  const credentials = Buffer.from(`${clientId}:${clientSecret}`).toString(
    "base64"
  );

  const response = await fetch(SPOTIFY_TOKEN_URL, {
    method: "POST",
    headers: {
      Authorization: `Basic ${credentials}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "client_credentials",
    }),
  });

  if (!response.ok) {
    const body = await response.text();

    throw new Error(
      `Spotify authentication failed: ${response.status} ${body}`
    );
  }

  const data = await response.json();

  accessToken = data.access_token;
  tokenExpiresAt = Date.now() + (data.expires_in - 60) * 1000;

  return data.access_token;
}

async function getArtistCover(artistId: string): Promise<string | null> {
  const token = await getAccessToken();

  const response = await fetch(`${SPOTIFY_API_URL}/artists/${artistId}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });

  if (!response.ok) {
    const body = await response.text();

    throw new Error(`Spotify request failed: ${response.status} ${body}`);
  }

  const artist = await response.json();

  return artist.images?.[0]?.url ?? null;
}

function extractSpotifyId(url: string) {
  const match = url.match(/open\.spotify\.com\/artist\/([a-zA-Z0-9]+)/);

  return match?.[1] ?? null;
}

function parseMusicArtists(): MusicArtist[] {
  return readCsv<Record<string, string>>("music-artists.csv").flatMap((row) => {
    if (!row.artist || !row.link) {
      return [];
    }

    const spotifyId = extractSpotifyId(row.link);

    if (!spotifyId) {
      console.warn(`Invalid Spotify artist URL: ${row.link}`);

      return [];
    }

    return [
      {
        name: row.artist,
        spotifyUrl: row.link,
        country: row.country?.trim().toUpperCase() || null,
        spotifyId,
      },
    ];
  });
}

export async function importMusicArtists(userId: string) {
  const artists = parseMusicArtists();

  let imported = 0;
  let updated = 0;

  for (const artist of artists) {
    const existing = await prisma.musicArtist.findUnique({
      where: { spotifyId: artist.spotifyId },
      select: { id: true },
    });

    let artistId: string;

    if (existing) {
      await prisma.musicArtist.update({
        where: { id: existing.id },
        data: {
          title: artist.name,
          country: artist.country,
          spotifyUrl: artist.spotifyUrl,
        },
      });

      artistId = existing.id;
      updated++;
    } else {
      const created = await prisma.musicArtist.create({
        data: {
          title: artist.name,
          spotifyId: artist.spotifyId,
          country: artist.country,
          spotifyUrl: artist.spotifyUrl,
          cover: await getArtistCover(artist.spotifyId),
        },
        select: { id: true },
      });

      artistId = created.id;
      imported++;
    }

    await prisma.library.upsert({
      where: {
        userId_source_musicArtistId: {
          userId,
          source: LibrarySource.SPOTIFY,
          musicArtistId: artistId,
        },
      },
      update: {},
      create: {
        userId,
        type: MediaType.MUSIC,
        source: LibrarySource.SPOTIFY,
        musicArtistId: artistId,
      },
    });
  }

  return {
    total: artists.length,
    imported,
    updated,
  };
}