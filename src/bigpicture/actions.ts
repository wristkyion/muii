import type { LibraryItem } from "./library";

// Fake for now: logs instead of launching. Real launching comes back later.
export function openItem(item: LibraryItem) {
  console.log(`[fake] open ${item.kind}: ${item.title} (${item.path})`);
}