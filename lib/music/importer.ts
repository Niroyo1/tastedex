import { prisma } from "@/lib/prisma";
import { parseMusicArtists } from "./parser";
import { getArtist } from "@/lib/spotify/artists";

export async function importMusicArtists(userId: string) {
  const artists = parseMusicArtists();

  let artistsImported = 0;
  let artistsUpdated = 0;

  for (const artist of artists) {
    const existing = await prisma.musicArtist.findUnique({
      where: {
        spotifyId: artist.spotifyId,
      },
    });

    let artistRecord;

    if (existing) {
      artistRecord = await prisma.musicArtist.update({
        where: {
          id: existing.id,
        },
        data: {
          title: artist.name,
          country: artist.country,
          spotifyUrl: artist.spotifyUrl,
        },
      });

      artistsUpdated++;
    } else {
      const spotifyArtist = await getArtist(artist.spotifyId);

      const cover =
        spotifyArtist.images.length > 0
          ? spotifyArtist.images[0].url
          : null;

      artistRecord = await prisma.musicArtist.create({
        data: {
          title: artist.name,
          spotifyId: artist.spotifyId,
          country: artist.country,
          spotifyUrl: artist.spotifyUrl,
          cover,
        },
      });

      artistsImported++;
    }

    await prisma.library.upsert({
      where: {
        userId_source_musicArtistId: {
          userId,
          source: "SPOTIFY",
          musicArtistId: artistRecord.id,
        },
      },
      update: {},
      create: {
        userId,
        type: "MUSIC",
        source: "SPOTIFY",
        musicArtistId: artistRecord.id,
      },
    });
  }

  return {
    artists: {
      total: artists.length,
      imported: artistsImported,
      updated: artistsUpdated,
    },
  };
}