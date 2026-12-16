import { useSyncExternalStore } from "react";
import { loadLibrary, subscribeLibrary, type ItemKind, type LibraryItem } from "./library";

let snapshot: LibraryItem[] = loadLibrary();

// Keep the snapshot current before React is notified of changes
subscribeLibrary(() => {
  snapshot = loadLibrary();
});

function subscribe(fn: () => void) {
  return subscribeLibrary(fn);
}

export function useLibrary(kind?: ItemKind): LibraryItem[] {
  const all = useSyncExternalStore(subscribe, () => snapshot);
  return kind ? all.filter((i) => i.kind === kind) : all;
}