import type { Shortcut } from "../../data/shortcuts";
import { launchPath } from "../actions";
import { useListNav } from "../useListNav";

type Props = {
  title: string;
  items: Shortcut[];
  active: boolean;
  onBack: () => void;
};

export function ShortcutScreen({ title, items, active, onBack }: Props) {
  const { index } = useListNav({
    active,
    count: items.length,
    vertical: true,
    onActivate: (i) => launchPath(items[i].path),
    onBack,
  });

  return (
    <section className="bp-screen">
      <h1 className="bp-title">{title}</h1>
      <div className="bp-list">
        {items.map((item, i) => (
          <div
            key={item.id}
            className={`bp-list-item ${active && i === index ? "focused" : ""}`}
          >
            <span>{item.label}</span>
            {!item.path && <span className="bp-sub">Not set</span>}
          </div>
        ))}
      </div>
    </section>
  );
}