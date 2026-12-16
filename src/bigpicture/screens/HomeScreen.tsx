import { mockGames } from "../../data/mockGames";
import { CoverRow } from "../components/CoverRow";
import { launchGame } from "../actions";
import { useListNav } from "../useListNav";

type Props = {
  active: boolean;
  onBack: () => void;
};

export function HomeScreen({ active, onBack }: Props) {
  const pinned = mockGames.filter((g) => g.installed).slice(0, 8);

  const { index } = useListNav({
    active,
    count: pinned.length,
    onActivate: (i) => launchGame(pinned[i]),
    onBack,
  });

  const current = pinned[index];

  return (
    <section className="bp-screen">
      <h1 className="bp-title">{current?.title ?? "Pinned"}</h1>
      <p className="bp-sub">Pinned</p>
      <CoverRow games={pinned} index={index} focused={active} />
    </section>
  );
}