import { useSyncExternalStore } from "react";

export type DevFlags = {
  fps: boolean;
  inputDebug: boolean;
  reduceMotion: boolean;
};

const KEY = "muii.devflags.v1";
const EVENT = "muii-devflags";
const defaults: DevFlags = { fps: false, inputDebug: false, reduceMotion: false };

function read(): DevFlags {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...defaults, ...JSON.parse(raw) } : defaults;
  } catch {
    return defaults;
  }
}

let snapshot: DevFlags = read();

function apply(flags: DevFlags) {
  document.documentElement.classList.toggle("reduce-motion", flags.reduceMotion);
}
apply(snapshot);

function subscribe(fn: () => void) {
  window.addEventListener(EVENT, fn);
  return () => window.removeEventListener(EVENT, fn);
}

export function setDevFlag<K extends keyof DevFlags>(key: K, value: DevFlags[K]) {
  snapshot = { ...snapshot, [key]: value };
  localStorage.setItem(KEY, JSON.stringify(snapshot));
  apply(snapshot);
  window.dispatchEvent(new Event(EVENT));
}

export function toggleDevFlag(key: keyof DevFlags) {
  setDevFlag(key, !snapshot[key]);
}

export function useDevFlags(): DevFlags {
  return useSyncExternalStore(subscribe, () => snapshot);
}