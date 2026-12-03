import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { steamService } from "@/lib/steam/importer";
import { getGameCountry } from "@/lib/igdb/games";
import { getAdminUserId } from "@/lib/session";

export async function POST() {
  try {
    
    const userId = await getAdminUserId();

    if (!userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const games = await steamService.getOwnedGames();

    let imported = 0;

    for (const game of games) {
      const existing = await prisma.game.findUnique({
        where: {
          steamAppId: game.appid,
        },
        select: {
          id: true,
          country: true,
        },
      });

      let country = existing?.country ?? null;

      if (!existing || !existing.country) {
        try {
          country = await getGameCountry(game.appid);
        } catch (error) {
          console.error(
            `IGDB error for Steam App ${game.appid}:`,
            error
          );
        }
      }

      const gameRecord = await prisma.game.upsert({
        where: {
          steamAppId: game.appid,
        },

        update: {
          title: game.name,
          hoursPlayed: game.playtime_forever / 60,
          ...(country && !existing?.country
            ? { country }
            : {}),
        },

        create: {
          steamAppId: game.appid,
          title: game.name,
          hoursPlayed: game.playtime_forever / 60,
          country,

          cover: `https://shared.cloudflare.steamstatic.com/store_item_assets/steam/apps/${game.appid}/library_600x900.jpg`,

          hero: `https://shared.cloudflare.steamstatic.com/store_item_assets/steam/apps/${game.appid}/library_hero.jpg`,
        },
      });

      await prisma.library.upsert({
        where: {
          userId_source_gameId: {
            userId,
            source: "STEAM",
            gameId: gameRecord.id,
          },
        },
        update: {
          source: "STEAM",
        },
        create: {
          userId,
          type: "GAME",
          source: "STEAM",
          gameId: gameRecord.id,
        },
      });

      imported++;
    }

    return NextResponse.json({
      success: true,
      imported,
    });
  } catch (e) {
    console.error(e);

    return NextResponse.json(
      {
        success: false,
      },
      {
        status: 500,
      }
    );
  }
}