import type { ControllerStyle } from "./controllerStyles";
import type { PinRecord } from "./pin";

export type Profile = {
  id: string;
  name: string;
  color: string;
  controllerStyle: ControllerStyle;
  pin?: PinRecord;
};

export type SavedState = {
  profiles: Profile[];
  activeId: string | null;
  lastActiveId: string | null;
  devUnlocked: boolean;
};

const KEY = "muii.state.v1";

export const avatarColors = ["#6d5efc", "#e4572e", "#29a19c", "#f3a712", "#3d5afe", "#c2185b"];

const empty: SavedState = {
  profiles: [],
  activeId: null,
  lastActiveId: null,
  devUnlocked: false,
};

export function loadState(): SavedState {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...empty, ...JSON.parse(raw) } : empty;
  } catch {
    return empty;
  }
}

export function saveState(state: SavedState) {
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function newId() {
  return Math.random().toString(36).slice(2, 10);
}