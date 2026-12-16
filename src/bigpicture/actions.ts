import type { Game } from "../types";

// Fake actions for now. They only log, so the buttons look and behave
// like the real ones without starting anything. Real launching comes back later.
export function launchGame(game: Game) {
  console.log("[fake] launch:", game.title);
}

export function installGame(game: Game) {
  console.log("[fake] install:", game.title);
}

export function openStorePage(game: Game) {
  console.log("[fake] store page:", game.title);
}

export function launchPath(path: string | null) {
  console.log("[fake] open app:", path ?? "no path set");
}