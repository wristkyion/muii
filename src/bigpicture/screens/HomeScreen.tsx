import { useEffect, useState } from "react";
import { openItem } from "../actions";
import { ClockWidget, LibraryWidget, StorageWidget } from "../components/HomeWidgets";
import { useLibrary } from "../useLibrary";
import "../assets/home.css";

const WIDGET_COUNT = 3;

type Pos = { row: number; col: number };
type Props = { active: boolean; onBack: () => void };

// Home has its own layout: row 0 is the widgets, row 1 is the pinned items.
export function HomeScreen({ active, onBack }: Props) {
  const all = useLibrary();
  const pinned = all.filter((i) => i.pinned);
  const rowCount = pinned.length > 0 ? 2 : 1;

  const [pos, setPos] = useState<Pos>({ row: 0, col: 0 });
  const row = Math.min(pos.row, rowCount - 1);
  const rowLength = row === 0 ? WIDGET_COUNT : pinned.length;
  const col = Math.min(pos.col, Math.max(rowLength - 1, 0));

  useEffect(() => {
    if (!active) return;

    const move = (dRow: number, dCol: number) => {
      setPos((p) => {
        const r = Math.min(Math.max(p.row + dRow, 0), rowCount - 1);
        const len = r === 0 ? WIDGET_COUNT : pinned.length;
        const c = Math.min(Math.max(p.col + dCol, 0), Math.max(len - 1, 0));
        return { row: r, col: c };
      });
    };

    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowUp") {
        if (row === 0) onBack();
        else move(-1, 0);
      } else if (e.key === "ArrowDown") move(1, 0);
      else if (e.key === "ArrowLeft") move(0, -1);
      else if (e.key === "ArrowRight") move(0, 1);
      else if (e.key === "Enter") {
        if (row === 1 && pinned[col]) openItem(pinned[col]);
      } else if (e.key === "Escape" || e.key === "Backspace") onBack();
    }

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, row, col, rowCount, pinned, onBack]);

  const counts = {
    game: all.filter((i) => i.kind === "game").length,
    app: all.filter((i) => i.kind === "app").length,
    media: all.filter((i) => i.kind === "media").length,
  };

  return (
    <section className="home">
      <div className="home-widgets">
        <ClockWidget focused={active && row === 0 && col === 0} />
        <StorageWidget focused={active && row === 0 && col === 1} />
        <LibraryWidget focused={active && row === 0 && col === 2} counts={counts} />
      </div>

      <h2 className="home-heading">Pinned</h2>
      {pinned.length > 0 ? (
        <div className="home-pins">
          {pinned.map((item, i) => (
            <div
              key={item.id}
              className={`home-pin ${active && row === 1 && col === i ? "focused" : ""}`}
              style={{ background: item.color }}
            >
              <span className="home-pin-title">{item.title}</span>
            </div>
          ))}
        </div>
      ) : (
        <p className="home-empty">
          Pin a game, app, or media item from its detail screen to show it here.
        </p>
      )}
    </section>
  );
}