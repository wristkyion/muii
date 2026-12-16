import { useEffect } from "react";
import { useApp } from "./AppState";
import { controllerStyleList } from "./controllerStyles";
import { toggleDevFlag, useDevFlags } from "./devFlags";
import { addDummyItems, clearLibrary, pinFirst, unpinAll } from "./library";
import { useListNav } from "./useListNav";

const onOff = (b: boolean) => (b ? "On" : "Off");

export function DevPanel() {
  const {
    devUnlocked, devOpen, setDevOpen, activeProfile, profiles, controllerStyle,
    replayStartup, logout, startAddUser, resetAll, lockDevTools,
  } = useApp();
  const flags = useDevFlags();

  const close = () => setDevOpen(false);

  const actions = [
    { label: `FPS counter: ${onOff(flags.fps)}`, run: () => toggleDevFlag("fps") },
    { label: `Show last input: ${onOff(flags.inputDebug)}`, run: () => toggleDevFlag("inputDebug") },
    { label: `Reduce motion: ${onOff(flags.reduceMotion)}`, run: () => toggleDevFlag("reduceMotion") },
    { label: "Replay startup animation", run: () => { close(); replayStartup(); } },
    { label: "Add test games, apps, media", run: () => addDummyItems() },
    { label: "Pin first 3 items to Home", run: () => pinFirst(3) },
    { label: "Unpin all items", run: () => unpinAll() },
    { label: "Clear library", run: () => clearLibrary() },
    { label: "Force new user screen", run: () => { close(); startAddUser(); } },
    { label: "Log out", run: () => { close(); logout(); } },
    { label: "Reset all profiles", run: () => { close(); resetAll(); } },
    { label: "Lock developer tools", run: () => lockDevTools() },
  ];

  const { index } = useListNav({
    active: devUnlocked && devOpen,
    count: actions.length,
    vertical: true,
    onActivate: (i) => actions[i].run(),
    onBack: close,
  });

  // Keep the focused row visible when the list is longer than the panel
  useEffect(() => {
    document
      .querySelector(".devpanel-item.focused")
      ?.scrollIntoView({ block: "nearest" });
  }, [index]);

  if (!devUnlocked || !devOpen) return null;

  const styleLabel = controllerStyleList.find((s) => s.id === controllerStyle)?.label ?? "";

  return (
    <aside className="devpanel" style={{ maxHeight: "86vh", overflowY: "auto" }}>
      <div className="devpanel-head">
        <span>Developer tools</span>
        <span>`</span>
      </div>
      <div className="devpanel-info">
        <div>Profile: {activeProfile?.name ?? "none"}</div>
        <div>Profiles saved: {profiles.length}</div>
        <div>Controller: {styleLabel}</div>
        <div>
          FPS {onOff(flags.fps)} · Input {onOff(flags.inputDebug)} · Motion{" "}
          {flags.reduceMotion ? "reduced" : "normal"}
        </div>
      </div>
      <div className="devpanel-list">
        {actions.map((a, i) => (
          <div key={a.label} className={`devpanel-item ${i === index ? "focused" : ""}`}>
            {a.label}
          </div>
        ))}
      </div>
    </aside>
  );
}