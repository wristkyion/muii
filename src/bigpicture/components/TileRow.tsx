import { useEffect } from "react";
import { kindLabel, type LibraryItem } from "../library";
import "../assets/library.css";

export type Tile = {
  id: string;
  title: string;
  color: string;
  subtitle?: string;
  add?: boolean;
};

export function toTile(item: LibraryItem): Tile {
  return {
    id: item.id,
    title: item.title,
    color: item.color,
    subtitle: kindLabel[item.kind],
  };
}

type Props = {
  tiles: Tile[];
  index: number;
  focused: boolean;
};

export function TileRow({ tiles, index, focused }: Props) {
  useEffect(() => {
    document
      .querySelector(".bp-tile.focused")
      ?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
  }, [index, focused]);

  return (
    <div className="bp-row">
      {tiles.map((t, i) => {
        const isFocused = focused && i === index;
        return (
          <div
            key={t.id}
            className={`bp-tile ${t.add ? "add" : ""} ${isFocused ? "focused" : ""}`}
            style={t.add ? undefined : { background: t.color }}
          >
            {t.add ? (
              <span>+</span>
            ) : (
              <>
                <span className="bp-tile-title">{t.title}</span>
                {t.subtitle && <span className="bp-tile-sub">{t.subtitle}</span>}
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}