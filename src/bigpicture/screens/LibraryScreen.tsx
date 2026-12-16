import { useState } from "react";
import { openItem } from "../actions";
import { TileRow, toTile, type Tile } from "../components/TileRow";
import { kindLabel, removeItem, togglePin, type ItemKind, type LibraryItem } from "../library";
import { useLibrary } from "../useLibrary";
import { useListNav } from "../useListNav";
import { AddScreen } from "./AddScreen";

type Props = {
  kind: ItemKind;
  title: string;
  active: boolean;
  onBack: () => void;
};

// One screen for games, media, and apps: a row of square tiles plus an Add tile
export function LibraryScreen({ kind, title, active, onBack }: Props) {
  const [adding, setAdding] = useState(false);
  const [detail, setDetail] = useState<LibraryItem | null>(null);
  const items = useLibrary(kind);

  const tiles: Tile[] = [
    ...items.map(toTile),
    { id: "add", title: "Add", color: "", add: true },
  ];
  const addIndex = items.length;

  const { index } = useListNav({
    active: active && !adding && !detail,
    count: tiles.length,
    onActivate: (i) => {
      if (i === addIndex) setAdding(true);
      else setDetail(items[i]);
    },
    onBack,
  });

  if (adding) {
    return (
      <AddScreen askKind={false} initialKind={kind} onDone={() => setAdding(false)} />
    );
  }

  if (detail) {
    return (
      <ItemDetail item={detail} active={active} onClose={() => setDetail(null)} />
    );
  }

  return (
    <section className="bp-screen">
      <h1 className="bp-title">{title}</h1>
      <p className="bp-sub">
        {items.length} {items.length === 1 ? "item" : "items"}
      </p>
      <TileRow tiles={tiles} index={index} focused={active && !adding && !detail} />
    </section>
  );
}

function ItemDetail({
  item,
  active,
  onClose,
}: {
  item: LibraryItem;
  active: boolean;
  onClose: () => void;
}) {
  // Read the live copy so the Pin label updates right after pressing it
  const live = useLibrary().find((i) => i.id === item.id) ?? item;

  const actions = [
    {
      label: live.kind === "game" ? "Play" : "Open",
      run: () => openItem(live),
    },
    {
      label: live.pinned ? "Unpin from Home" : "Pin to Home",
      run: () => togglePin(live.id),
    },
    {
      label: "Remove",
      run: () => {
        removeItem(live.id);
        onClose();
      },
    },
  ];

  const { index } = useListNav({
    active,
    count: actions.length,
    onActivate: (i) => actions[i].run(),
    onBack: onClose,
  });

  return (
    <section className="bp-detail">
      <div className="bp-detail-cover" style={{ background: live.color }} />
      <div className="bp-detail-info">
        <h1 className="bp-title">{live.title}</h1>
        <p className="bp-sub">{kindLabel[live.kind]}</p>
        <p className="bp-sub path">{live.path || "No path set"}</p>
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