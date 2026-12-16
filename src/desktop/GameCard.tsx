import { useState } from "react";
import type { Game } from "../types";

type Props = {
  game: Game;
  selected: boolean;
  onSelect: (id: string) => void;
};

export function GameCard({ game, selected, onSelect }: Props) {
  const [failed, setFailed] = useState(false);
  const cover =
    game.store_appid && !failed
      ? `https://cdn.akamai.steamstatic.com/steam/apps/${game.store_appid}/library_600x900.jpg`
      : null;

  return (
    <button
      className={`game-card ${selected ? "selected" : ""}`}
      onClick={() => onSelect(game.id)}
    >
      <div className="cover">
        {cover ? (
          <img src={cover} alt="" loading="lazy" onError={() => setFailed(true)} />
        ) : (
          <div className="cover-placeholder">{game.title}</div>
        )}
      </div>
      <div className="card-title">{game.title}</div>
      {!game.installed && <div className="card-tag">Not installed</div>}
    </button>
  );
}