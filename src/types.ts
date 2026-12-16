export type Source = "steam" | "epic" | "local";

export interface Game {
  id: string;
  title: string;
  source: Source;
  store_appid: number | null;
  installed: boolean;
}