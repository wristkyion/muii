export type Shortcut = {
  id: string;
  label: string;
  path: string | null;
};

export const mediaShortcuts: Shortcut[] = [
  { id: "video", label: "Video player", path: null },
  { id: "photos", label: "Photo viewer", path: null },
];

export const appShortcuts: Shortcut[] = [
  {
    id: "browser",
    label: "Browser (Edge)",
    path: "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  },
];