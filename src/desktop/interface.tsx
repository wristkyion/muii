import { useMemo, useState } from "react";
import type { Source } from "../types";
import { mockGames } from "../data/mockGames";
import { GameCard } from "./GameCard";
import { storeUrl } from "../components/ui";
import "./assets/desktop.css";

type Filter = "all" | Source;

const filters: { key: Filter; label: string }[] = [
  { key: "all", label: "All games" },
  { key: "steam", label: "Steam" },
  { key: "epic", label: "Epic" },
  { key: "local", label: "Local" },
];

export default function DesktopInterface() {
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const games = useMemo(() => {
    const q = query.trim().toLowerCase();
    return mockGames
      .filter((g) => filter === "all" || g.source === filter)
      .filter((g) => g.title.toLowerCase().includes(q))
      .sort((a, b) => a.title.localeCompare(b.title));
  }, [filter, query]);

  const selected = mockGames.find((g) => g.id === selectedId) ?? null;
  const link = selected ? storeUrl(selected.store_appid) : null;

  return (
    <div className="launcher">
      <aside className="sidebar">
        <div className="brand">muii</div>
        {filters.map((f) => (
          <button
            key={f.key}
            className={`nav-item ${filter === f.key ? "active" : ""}`}
            onClick={() => setFilter(f.key)}
          >
            {f.label}
          </button>
        ))}
      </aside>

      <main className="main">
        <header className="topbar">
          <input
            className="search"
            placeholder="Search games"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <span className="count">{games.length} games</span>
        </header>

        <section className="grid">
          {games.map((g) => (
            <GameCard
              key={g.id}
              game={g}
              selected={g.id === selectedId}
              onSelect={setSelectedId}
            />
          ))}
        </section>

        {games.length === 0 && <p className="empty">No games match your search.</p>}
      </main>

      {selected && (
        <aside className="details">
          <button className="close" onClick={() => setSelectedId(null)}>
            ×
          </button>
          <h2>{selected.title}</h2>
          <p className="meta">
            {selected.source.toUpperCase()} · {selected.installed ? "Installed" : "Not installed"}
          </p>
          <button className="play" disabled={!selected.installed}>
            {selected.installed ? "Play" : "Install"}
          </button>
          {link && (
            <a className="store" href={link} target="_blank" rel="noreferrer">
              View on Steam store
            </a>
          )}
        </aside>
      )}
    </div>
  );
}