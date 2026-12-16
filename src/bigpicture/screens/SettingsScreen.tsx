import { useEffect, useState } from "react";
import { useApp } from "../AppState";
import { PinPad } from "../components/PinPad";
import { TileRow, type Tile } from "../components/TileRow";
import { controllerStyleList, nextStyle } from "../controllerStyles";
import { toggleDevFlag, useDevFlags } from "../devFlags";
import { checkPin, makePin } from "../pin";
import "../assets/settings.css";

type Item = { label: string; value?: string; run: () => void };
type Category = { id: string; label: string; color: string; items: Item[] };

type Kind = "set" | "change" | "remove";
type Flow = {
  kind: Kind;
  stage: "verify" | "new" | "confirm";
  first?: string;
  message?: string;
};

type Props = {
  active: boolean;
  onBack: () => void;
};

const noop = () => {};
const onOff = (b: boolean) => (b ? "On" : "Off");

const colors = ["#6d5efc", "#e4572e", "#29a19c", "#f3a712", "#3d5afe", "#c2185b", "#2e7d32"];

export function SettingsScreen({ active, onBack }: Props) {
  const {
    activeProfile, controllerStyle, setControllerStyle,
    devUnlocked, setDevOpen, logout, setPin, startAddUser, replayStartup,
  } = useApp();
  const flags = useDevFlags();

  const [flow, setFlow] = useState<Flow | null>(null);
  const [catIndex, setCatIndex] = useState(0);
  const [opened, setOpened] = useState(false);
  const [itemIndex, setItemIndex] = useState(0);

  const hasPin = !!activeProfile?.pin;
  const styleLabel = controllerStyleList.find((s) => s.id === controllerStyle)?.label ?? "";

  const startFlow = (kind: Kind) =>
    setFlow({ kind, stage: kind === "set" ? "new" : "verify" });

  const pinItems: Item[] = hasPin
    ? [
        { label: "Change PIN", value: "On", run: () => startFlow("change") },
        { label: "Remove PIN", value: "On", run: () => startFlow("remove") },
      ]
    : [{ label: "Set PIN", value: "Off", run: () => startFlow("set") }];

  const allCategories: Category[] = [
    {
      id: "display",
      label: "Display",
      color: colors[0],
      items: [
        { label: "Theme", value: "Dark (light in beta)", run: noop },
        { label: "Text size", value: "Standard", run: noop },
      ],
    },
    {
      id: "audio",
      label: "Audio",
      color: colors[1],
      items: [
        { label: "Output device", value: "Default", run: noop },
        { label: "Volume", value: "Follows Windows", run: noop },
      ],
    },
    {
      id: "controller",
      label: "Controller",
      color: colors[2],
      items: [
        {
          label: "Button style",
          value: styleLabel,
          run: () => setControllerStyle(nextStyle(controllerStyle)),
        },
        { label: "Vibration", value: "On", run: noop },
        { label: "Remap buttons", value: "Beta", run: noop },
      ],
    },
    {
      id: "users",
      label: "Users",
      color: colors[3],
      items: [
        { label: "Current user", value: activeProfile?.name ?? "None", run: () => logout() },
        ...pinItems,
        { label: "Add user", run: () => startAddUser() },
      ],
    },
    {
      id: "software",
      label: "Software update",
      color: colors[4],
      items: [
        { label: "Current version", value: "muii 0.0.2a (alpha)", run: noop },
        { label: "Check for updates", value: "Not available yet", run: noop },
      ],
    },
    {
      id: "developer",
      label: "Developer",
      color: colors[5],
      items: [
        { label: "Developer tools", value: "Open panel", run: () => setDevOpen(true) },
        { label: "Show FPS", value: onOff(flags.fps), run: () => toggleDevFlag("fps") },
        {
          label: "Show last input",
          value: onOff(flags.inputDebug),
          run: () => toggleDevFlag("inputDebug"),
        },
        {
          label: "Reduce motion",
          value: onOff(flags.reduceMotion),
          run: () => toggleDevFlag("reduceMotion"),
        },
        { label: "Replay startup", run: () => replayStartup() },
      ],
    },
    {
      id: "about",
      label: "About",
      color: colors[6],
      items: [
        { label: "App", value: "muii", run: noop },
        { label: "License", value: "PolyForm Noncommercial 1.0.0", run: noop },
      ],
    },
  ];

  // Developer is only listed once developer tools are unlocked
  const categories = allCategories.filter((c) => c.id !== "developer" || devUnlocked);

  // If developer tools get locked while Developer is selected, fall back to a valid index
  const safeCat = Math.min(catIndex, categories.length - 1);
  const items = categories[safeCat].items;

  useEffect(() => {
    if (!active || flow) return;

    function onKey(e: KeyboardEvent) {
      if (!opened) {
        // Square category tiles: only Enter (or A) opens a category
        if (e.key === "ArrowLeft") {
          setCatIndex((i) => Math.max(i - 1, 0));
        } else if (e.key === "ArrowRight") {
          setCatIndex((i) => Math.min(i + 1, categories.length - 1));
        } else if (e.key === "Enter") {
          setOpened(true);
          setItemIndex(0);
        } else if (e.key === "ArrowUp" || e.key === "Escape" || e.key === "Backspace") {
          onBack();
        }
        return;
      }

      // Category list panel
      if (e.key === "ArrowDown") {
        setItemIndex((i) => Math.min(i + 1, items.length - 1));
      } else if (e.key === "ArrowUp") {
        setItemIndex((i) => Math.max(i - 1, 0));
      } else if (e.key === "Enter") {
        items[itemIndex]?.run();
      } else if (e.key === "Escape" || e.key === "Backspace") {
        setOpened(false);
      }
    }

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, flow, opened, catIndex, itemIndex, items, categories.length, onBack]);

  async function onPin(pin: string) {
    if (!flow || !activeProfile) return;

    if (flow.stage === "verify") {
      const ok = activeProfile.pin ? await checkPin(pin, activeProfile.pin) : false;
      if (!ok) {
        setFlow({ ...flow, message: "Wrong PIN, try again" });
        return;
      }
      if (flow.kind === "remove") {
        setPin(activeProfile.id, null);
        setFlow(null);
        return;
      }
      setFlow({ ...flow, stage: "new", message: undefined });
      return;
    }

    if (flow.stage === "new") {
      setFlow({ ...flow, stage: "confirm", first: pin, message: undefined });
      return;
    }

    if (pin !== flow.first) {
      setFlow({ ...flow, stage: "new", first: undefined, message: "PINs did not match" });
      return;
    }
    setPin(activeProfile.id, await makePin(pin));
    setFlow(null);
  }

  if (flow) {
    const title =
      flow.stage === "verify"
        ? "Enter current PIN"
        : flow.stage === "new"
          ? "Enter new PIN"
          : "Confirm new PIN";

    return (
      <PinPad
        title={title}
        message={flow.message}
        onComplete={onPin}
        onCancel={() => setFlow(null)}
      />
    );
  }

  // Square category tiles, same style as the library
  if (!opened) {
    const tiles: Tile[] = categories.map((c) => ({
      id: c.id,
      title: c.label,
      color: c.color,
    }));

    return (
      <section className="bp-screen">
        <h1 className="bp-title">Settings</h1>
        <TileRow tiles={tiles} index={safeCat} focused={active} />
      </section>
    );
  }

  // Category list panel: fullscreen, covers the top bar and menu
  return (
    <div className="bp-fullscreen">
      <section className="set-panel">
        <div className="set-head">
          <span>{categories[safeCat].label}</span>
          <span className="set-head-hint">Esc to go back</span>
        </div>

        <div className="set-list">
          {items.map((item, i) => (
            <div
              key={item.label}
              className={`set-row ${active && i === itemIndex ? "focused" : ""}`}
            >
              <span className="set-icon">{item.label.charAt(0)}</span>
              <span className="set-label">{item.label}</span>
              {item.value && <span className="set-val">{item.value}</span>}
            </div>
          ))}
        </div>

        <div className="set-footer">
          <span>↑ ↓ Move</span>
          <span>Enter Select</span>
          <span>Esc Back</span>
        </div>
      </section>
    </div>
  );
}