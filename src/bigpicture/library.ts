export type ItemKind = "game" | "app" | "media";

export type LibraryItem = {
  id: string;
  kind: ItemKind;
  title: string;
  path: string;
  color: string;
  createdAt: number;
  pinned?: boolean;
};

export function togglePin(id: string) {
  save(loadLibrary().map((i) => (i.id === id ? { ...i, pinned: !i.pinned } : i)));
}

export const kindLabel: Record<ItemKind, string> = {
  game: "Game",
  app: "App",
  media: "Media",
};

const KEY = "muii.library.v1";
const CHANGE = "muii-library-change";

const palette = ["#6d5efc", "#e4572e", "#29a19c", "#f3a712", "#3d5afe", "#c2185b", "#2e7d32", "#5d4037"];

export function loadLibrary(): LibraryItem[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function save(items: LibraryItem[]) {
  localStorage.setItem(KEY, JSON.stringify(items));
  window.dispatchEvent(new Event(CHANGE));
}

export function subscribeLibrary(fn: () => void) {
  window.addEventListener(CHANGE, fn);
  window.addEventListener("storage", fn);
  return () => {
    window.removeEventListener(CHANGE, fn);
    window.removeEventListener("storage", fn);
  };
}

export function addItem(input: { kind: ItemKind; title: string; path: string }) {
  const items = loadLibrary();
  const item: LibraryItem = {
    id: Math.random().toString(36).slice(2, 10),
    kind: input.kind,
    title: input.title.trim(),
    path: input.path.trim(),
    color: palette[items.length % palette.length],
    createdAt: Date.now(),
  };
  save([item, ...items]);
}

export function removeItem(id: string) {
  save(loadLibrary().filter((i) => i.id !== id));
}

// Dev only: sample items for testing the screens
export function addDummyItems() {
  const samples: { kind: ItemKind; title: string }[] = [
    { kind: "game", title: "Test Game One" },
    { kind: "game", title: "Test Game Two" },
    { kind: "game", title: "Test Game Three" },
    { kind: "app", title: "Test App" },
    { kind: "media", title: "Test Movie" },
    { kind: "media", title: "Test Photos" },
  ];
  const items = loadLibrary();
  const added: LibraryItem[] = samples.map((s, i) => ({
    id: Math.random().toString(36).slice(2, 10),
    kind: s.kind,
    title: s.title,
    path: "C:\\dummy\\item.exe",
    color: palette[(items.length + i) % palette.length],
    createdAt: Date.now(),
  }));
  save([...added, ...items]);
}

export function clearLibrary() {
  save([]);
}

export function pinFirst(count: number) {
  save(loadLibrary().map((item, i) => (i < count ? { ...item, pinned: true } : item)));
}

export function unpinAll() {
  save(loadLibrary().map((item) => ({ ...item, pinned: false })));
}