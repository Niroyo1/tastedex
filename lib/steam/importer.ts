const BASE_URL = "https://api.steampowered.com";

export interface SteamOwnedGame {
  appid: number;
  name: string;
  playtime_forever: number;
  img_icon_url: string;
  has_community_visible_stats?: boolean;
}

class SteamService {
  async getOwnedGames(): Promise<SteamOwnedGame[]> {
    const params = new URLSearchParams({
      key: process.env.STEAM_API_KEY!,
      steamid: process.env.STEAM_USER_ID!,
      include_appinfo: "true",
      include_played_free_games: "true",
      include_free_sub: "true",
      skip_unvetted_apps: "false",
      format: "json",
    });

    const response = await fetch(
      `${BASE_URL}/IPlayerService/GetOwnedGames/v1/?${params}`,
      {
        cache: "no-store",
      }
    );

    if (!response.ok) {
      throw new Error("Steam API Error");
    }

    const json = await response.json();

    return json.response.games ?? [];
  }
}

export const steamService = new SteamService();