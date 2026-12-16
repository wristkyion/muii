import { useEffect, useState } from "react";

type Options = {
  active: boolean;
  count: number;
  vertical?: boolean;
  onActivate: (index: number) => void;
  onBack: () => void;
};

// Keyboard navigation for one list. Returns the focused index.
export function useListNav({ active, count, vertical = false, onActivate, onBack }: Options) {
  const [raw, setRaw] = useState(0);
  const index = Math.min(raw, Math.max(count - 1, 0));

  useEffect(() => {
    if (!active) return;
    const forward = vertical ? "ArrowDown" : "ArrowRight";
    const backward = vertical ? "ArrowUp" : "ArrowLeft";

    function onKey(e: KeyboardEvent) {
      if (e.key === forward) {
        setRaw(Math.max(0, Math.min(index + 1, count - 1)));
      } else if (e.key === backward) {
        if (vertical && index === 0) onBack();
        else setRaw(Math.max(index - 1, 0));
      } else if (e.key === "ArrowUp" && !vertical) {
        onBack();
      } else if (e.key === "Enter") {
        if (count > 0) onActivate(index);
      } else if (e.key === "Escape" || e.key === "Backspace") {
        onBack();
      }
    }

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, count, vertical, index, onActivate, onBack]);

  return { index };
}