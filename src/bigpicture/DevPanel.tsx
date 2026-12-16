import { useApp } from "./AppState";
import { controllerStyleList } from "./controllerStyles";
import { addDummyItems, clearLibrary } from "./library";
import { useListNav } from "./useListNav";

export function DevPanel() {
  const {
    devUnlocked, devOpen, setDevOpen, activeProfile, profiles, controllerStyle,
    replayStartup, logout, startAddUser, resetAll, lockDevTools,
  } = useApp();

  const close = () => setDevOpen(false);

  const actions = [
    { label: "Replay startup animation", run: () => { close(); replayStartup(); } },
    { label: "Add test games, apps, media", run: () => addDummyItems() },
    { label: "Clear library", run: () => clearLibrary() },
    { label: "Log out", run: () => { close(); logout(); } },
    { label: "Add new user", run: () => { close(); startAddUser(); } },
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

  if (!devUnlocked || !devOpen) return null;

  const styleLabel = controllerStyleList.find((s) => s.id === controllerStyle)?.label ?? "";

  return (
    <aside className="devpanel">
      <div className="devpanel-head">
        <span>Developer tools</span>
        <span>`</span>
      </div>
      <div className="devpanel-info">
        <div>Profile: {activeProfile?.name ?? "none"}</div>
        <div>Profiles saved: {profiles.length}</div>
        <div>Controller: {styleLabel}</div>
        <div>Theme: dark</div>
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