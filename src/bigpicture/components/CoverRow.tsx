import { useEffect } from "react";
import type { Game } from "../../types";

type Props = {
  games: Game[];
  index: number;
  focused: boolean;
};

export function coverUrl(appid: number | null) {
  return appid
    ? `https://cdn.akamai.steamstatic.com/steam/apps/${appid}/library_600x900.jpg`
    : null;
}

export function CoverRow({ games, index, focused }: Props) {
  useEffect(() => {
    document
      .querySelector(".bp-card.focused")
      ?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
  }, [index, focused]);

  return (
    <div className="bp-row">
      {games.map((g, i) => {
        const cover = coverUrl(g.store_appid);
        const isFocused = focused && i === index;
        return (
          <div key={g.id} className={`bp-card ${isFocused ? "focused" : ""}`}>
            {cover ? (
              <img src={cover} alt="" />
            ) : (
              <div className="bp-placeholder">{g.title}</div>
            )}
          </div>
        );
      })}
    </div>
  );
}