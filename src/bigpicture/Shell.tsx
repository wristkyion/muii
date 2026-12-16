import { useEffect, useState } from "react";
import { getCurrentWindow } from "@tauri-apps/api/window";
import "../styles/tokens.css";
import "./assets/shell.css";
import { HomeScreen } from "./screens/HomeScreen";
import { GameScreen } from "./screens/GameScreen";
import { ShortcutScreen } from "./screens/ShortcutScreen";
import { SettingsScreen } from "./screens/SettingsScreen";
import { mediaShortcuts, appShortcuts } from "../data/shortcuts";
import { buttonLabels } from "./controllerStyles";
import { useApp } from "./AppState";

const menuItems = [
  { id: "home", label: "Home" },
  { id: "game", label: "Game" },
  { id: "media", label: "Media" },
  { id: "apps", label: "Apps" },
  { id: "settings", label: "Settings" },
];

type Battery = { level: number; charging: boolean };

function powerLabel(b: Battery) {
  // Desktops report 100% and charging, so show AC power instead
  if (b.level === 100 && b.charging) return "AC power";
  return `${b.level}%${b.charging ? " (charging)" : ""}`;
}

export default function Shell() {
  const [menuIndex, setMenuIndex] = useState(0);
  const [inContent, setInContent] = useState(false);
  const { activeProfile, controllerStyle, devOpen } = useApp();
  const [now, setNow] = useState(new Date());
  const [battery, setBattery] = useState<Battery | null>(null);
  const [online, setOnline] = useState(navigator.onLine);

  const activeId = menuItems[menuIndex].id;
  const labels = buttonLabels[controllerStyle];

  // Dark theme for now. Light is added in beta.
  useEffect(() => {
    document.documentElement.dataset.theme = "dark";
  }, []);

  // Clock
  useEffect(() => {
    const clock = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(clock);
  }, []);

  // Battery (returns nothing where the battery API is missing)
  useEffect(() => {
    async function readBattery() {
      const b = await (navigator as any).getBattery?.();
      if (b) setBattery({ level: Math.round(b.level * 100), charging: b.charging });
    }
    readBattery();
    const timer = setInterval(readBattery, 60000);
    return () => clearInterval(timer);
  }, []);

  // Network status
  useEffect(() => {
    const up = () => setOnline(true);
    const down = () => setOnline(false);
    window.addEventListener("online", up);
    window.addEventListener("offline", down);
    return () => {
      window.removeEventListener("online", up);
      window.removeEventListener("offline", down);
    };
  }, []);

  // Top menu keys. Only active when focus is on the menu and the dev panel is closed.
  useEffect(() => {
    if (inContent || devOpen) return;

    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowLeft") setMenuIndex((i) => Math.max(i - 1, 0));
      else if (e.key === "ArrowRight") setMenuIndex((i) => Math.min(i + 1, menuItems.length - 1));
      else if (e.key === "ArrowDown" || e.key === "Enter") setInContent(true);
      else if (e.key === "Escape") getCurrentWindow().close();
    }

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [inContent, devOpen]);

  const exitToMenu = () => setInContent(false);

  function renderScreen() {
    const live = inContent && !devOpen;
    switch (activeId) {
      case "home":
        return <HomeScreen active={live} onBack={exitToMenu} />;
      case "game":
        return <GameScreen active={live} onBack={exitToMenu} />;
      case "media":
        return (
          <ShortcutScreen title="Media" items={mediaShortcuts} active={live} onBack={exitToMenu} />
        );
      case "apps":
        return (
          <ShortcutScreen title="Apps" items={appShortcuts} active={live} onBack={exitToMenu} />
        );
      case "settings":
        return <SettingsScreen active={live} onBack={exitToMenu} />;
      default:
        return null;
    }
  }

  const hints = inContent
    ? [
        { glyph: labels.confirm, text: "Select" },
        { glyph: labels.back, text: "Back" },
      ]
    : [
        { glyph: "←→", text: "Browse" },
        { glyph: labels.confirm, text: "Open" },
      ];
  const ordered = labels.swapped ? [...hints].reverse() : hints;

  return (
    <div className="bp-shell">
      <header className="bp-topbar">
        <div className="bp-profile">
          <div className="bp-avatar" style={{ background: activeProfile?.color }} />
          <span>{activeProfile?.name ?? "Player"}</span>
        </div>
        <div />
        <div className="bp-status">
          <span>{online ? "Wi-Fi" : "Offline"}</span>
          {battery && <span>{powerLabel(battery)}</span>}
          <span>{now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
        </div>
      </header>

      <nav className="bp-menu">
        {menuItems.map((item, i) => (
          <div
            key={item.id}
            className={`bp-menu-item ${i === menuIndex ? "current" : ""} ${
              !inContent && i === menuIndex ? "focused" : ""
            }`}
          >
            {item.label}
          </div>
        ))}
      </nav>

      <main className="bp-content">{renderScreen()}</main>

      <footer className="bp-footer">
        {ordered.map((h) => (
          <span key={h.text}>
            <span className="bp-glyph">{h.glyph}</span>
            {h.text}
          </span>
        ))}
      </footer>
    </div>
  );
}