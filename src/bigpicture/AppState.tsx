import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { ControllerStyle } from "./controllerStyles";
import type { PinRecord } from "./pin";
import { loadState, saveState, newId, type Profile, type SavedState } from "./state";
import { useGamepad } from "./useGamepad";

type AppValue = {
  profiles: Profile[];
  activeProfile: Profile | null;
  lastActiveId: string | null;
  controllerStyle: ControllerStyle;
  setControllerStyle: (style: ControllerStyle) => void;
  devUnlocked: boolean;
  devOpen: boolean;
  setDevOpen: (open: boolean) => void;
  lockDevTools: () => void;
  startupDone: boolean;
  finishStartup: () => void;
  replayStartup: () => void;
  addingUser: boolean;
  startAddUser: () => void;
  cancelAddUser: () => void;
  createProfile: (name: string, color: string, style: ControllerStyle, pin?: PinRecord) => void;
  setPin: (id: string, pin: PinRecord | null) => void;
  login: (id: string) => void;
  logout: () => void;
  resetAll: () => void;
};

const AppContext = createContext<AppValue | null>(null);

export function useApp(): AppValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}

const DEV_PRESSES = 5;
const DEV_WINDOW_MS = 3000;

// On launch, go straight into the last profile if it has no PIN
function withAutoLogin(s: SavedState): SavedState {
  const last = s.profiles.find((p) => p.id === s.lastActiveId);
  if (last && !last.pin && !s.activeId) return { ...s, activeId: last.id };
  return s;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState<SavedState>(() => withAutoLogin(loadState()));
  const [startupDone, setStartupDone] = useState(false);
  const [addingUser, setAddingUser] = useState(false);
  const [devOpen, setDevOpen] = useState(false);

  useGamepad();

  useEffect(() => {
    saveState(saved);
  }, [saved]);

  const activeProfile = saved.profiles.find((p) => p.id === saved.activeId) ?? null;

  // Dev tools: press ` five times within 3 seconds to unlock.
  // After that, ` opens and closes the panel.
  useEffect(() => {
    let presses: number[] = [];

    function onKey(e: KeyboardEvent) {
      if (e.key !== "`") return;

      const now = Date.now();
      presses = [...presses.filter((t) => now - t < DEV_WINDOW_MS), now];

      if (saved.devUnlocked) {
        setDevOpen((open) => !open);
      } else if (presses.length >= DEV_PRESSES) {
        presses = [];
        setSaved((s) => ({ ...s, devUnlocked: true }));
      }
    }

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [saved.devUnlocked]);

  const setControllerStyle = useCallback((style: ControllerStyle) => {
    setSaved((s) => ({
      ...s,
      profiles: s.profiles.map((p) => (p.id === s.activeId ? { ...p, controllerStyle: style } : p)),
    }));
  }, []);

  const createProfile = useCallback(
    (name: string, color: string, style: ControllerStyle, pin?: PinRecord) => {
      const profile: Profile = { id: newId(), name, color, controllerStyle: style, pin };
      setSaved((s) => ({
        ...s,
        profiles: [...s.profiles, profile],
        activeId: profile.id,
        lastActiveId: profile.id,
      }));
      setAddingUser(false);
    },
    []
  );

  const setPin = useCallback((id: string, pin: PinRecord | null) => {
    setSaved((s) => ({
      ...s,
      profiles: s.profiles.map((p) => (p.id === id ? { ...p, pin: pin ?? undefined } : p)),
    }));
  }, []);

  const login = useCallback((id: string) => {
    setSaved((s) => ({ ...s, activeId: id, lastActiveId: id }));
  }, []);

  const logout = useCallback(() => {
    setSaved((s) => ({ ...s, activeId: null }));
  }, []);

  const lockDevTools = useCallback(() => {
    setSaved((s) => ({ ...s, devUnlocked: false }));
    setDevOpen(false);
  }, []);

  const resetAll = useCallback(() => {
    setSaved((s) => ({
      profiles: [],
      activeId: null,
      lastActiveId: null,
      devUnlocked: s.devUnlocked,
    }));
    setAddingUser(false);
  }, []);

  const finishStartup = useCallback(() => setStartupDone(true), []);
  const replayStartup = useCallback(() => setStartupDone(false), []);
  const startAddUser = useCallback(() => setAddingUser(true), []);
  const cancelAddUser = useCallback(() => setAddingUser(false), []);

  const value = useMemo<AppValue>(
    () => ({
      profiles: saved.profiles,
      activeProfile,
      lastActiveId: saved.lastActiveId,
      controllerStyle: activeProfile?.controllerStyle ?? "xbox",
      setControllerStyle,
      devUnlocked: saved.devUnlocked,
      devOpen,
      setDevOpen,
      lockDevTools,
      startupDone,
      finishStartup,
      replayStartup,
      addingUser,
      startAddUser,
      cancelAddUser,
      createProfile,
      setPin,
      login,
      logout,
      resetAll,
    }),
    [
      saved, activeProfile, setControllerStyle, devOpen, lockDevTools, startupDone,
      finishStartup, replayStartup, addingUser, startAddUser, cancelAddUser,
      createProfile, setPin, login, logout, resetAll,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}