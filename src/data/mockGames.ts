import type { Game } from "../types";

export const mockGames: Game[] = [
  { id: "steam:570", title: "Dota 2", source: "steam", store_appid: 570, installed: true },
  { id: "steam:730", title: "Counter-Strike 2", source: "steam", store_appid: 730, installed: true },
  { id: "steam:1245620", title: "ELDEN RING", source: "steam", store_appid: 1245620, installed: true },
  { id: "steam:292030", title: "The Witcher 3", source: "steam", store_appid: 292030, installed: false },
  { id: "steam:1091500", title: "Cyberpunk 2077", source: "steam", store_appid: 1091500, installed: true },
  { id: "epic:fortnite", title: "Fortnite", source: "epic", store_appid: null, installed: true },
  { id: "epic:rocketleague", title: "Rocket League", source: "epic", store_appid: null, installed: false },
  { id: "local:prototype", title: "My Indie Prototype", source: "local", store_appid: null, installed: true },
];