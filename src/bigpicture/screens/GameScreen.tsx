import { useState } from "react";
import type { Game } from "../../types";
import { mockGames } from "../../data/mockGames";
import { CoverRow, coverUrl } from "../components/CoverRow";
import { installGame, launchGame, openStorePage } from "../actions";
import { useListNav } from "../useListNav";

type Props = {
  active: boolean;
  onBack: () => void;
};

export function GameScreen({ active, onBack }: Props) {
  const [openId, setOpenId] = useState<string | null>(null);
  const games = mockGames;

  const { index } = useListNav({
    active: active && openId === null,
    count: games.length,
    onActivate: (i) => setOpenId(games[i].id),
    onBack,
  });

  const opened = games.find((g) => g.id === openId);
  if (opened) {
    return (
      <GameDetail
        game={opened}
        active={active}
        onClose={() => setOpenId(null)}
      />
    );
  }

  const current = games[index];

  return (
    <section className="bp-screen">
      <h1 className="bp-title">{current?.title}</h1>
      <p className="bp-sub">{current?.installed ? "Installed" : "Not installed"}</p>
      <CoverRow games={games} index={index} focused={active} />
    </section>
  );
}

function GameDetail({
  game,
  active,
  onClose,
}: {
  game: Game;
  active: boolean;
  onClose: () => void;
}) {
  const cover = coverUrl(game.store_appid);

  const actions = [
    {
      label: game.installed ? "Play" : "Install",
      run: () => (game.installed ? launchGame(game) : installGame(game)),
    },
    { label: "Store page", run: () => openStorePage(game) },
  ];

  const { index } = useListNav({
    active,
    count: actions.length,
    onActivate: (i) => actions[i].run(),
    onBack: onClose,
  });

  return (
    <section className="bp-detail">
      <div className="bp-detail-cover">
        {cover ? (
          <img src={cover} alt="" />
        ) : (
          <div className="bp-placeholder">{game.title}</div>
        )}
      </div>

      <div className="bp-detail-info">
        <h1 className="bp-title">{game.title}</h1>
        <p className="bp-sub">
          {game.source.toUpperCase()} · {game.installed ? "Installed" : "Not installed"}
        </p>
        <div className="bp-buttons">
          {actions.map((a, i) => (
            <div
              key={a.label}
              className={`bp-button ${active && i === index ? "focused" : ""}`}
            >
              {a.label}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}