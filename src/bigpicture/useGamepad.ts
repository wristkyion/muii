import { useEffect } from "react";

// Standard gamepad layout (Xbox, PS5, and Switch Pro through the browser's Gamepad API).
// Buttons are matched by position, so the bottom button is always "confirm".
const BUTTON_KEYS: Record<number, string> = {
  0: "Enter",   // bottom face button (A / Cross)
  1: "Escape",  // right face button (B / Circle)
  8: "`",       // Select / View / Share (opens the dev panel)
  12: "ArrowUp",
  13: "ArrowDown",
  14: "ArrowLeft",
  15: "ArrowRight",
};

const STICK_DEADZONE = 0.5;
const REPEAT_DELAY_MS = 400;
const REPEAT_EVERY_MS = 120;

type Held = { since: number; last: number };

// Turns controller input into the same keydown events the keyboard sends,
// so every screen works with a controller without any changes.
export function useGamepad() {
  useEffect(() => {
    const held: Record<string, Held> = {};
    let frame = 0;

    function press(key: string) {
      window.dispatchEvent(new KeyboardEvent("keydown", { key }));
    }

    function poll(now: number) {
      const active = new Set<string>();

      for (const pad of navigator.getGamepads()) {
        if (!pad) continue;

        for (const [index, key] of Object.entries(BUTTON_KEYS)) {
          if (pad.buttons[Number(index)]?.pressed) active.add(key);
        }

        const x = pad.axes[0] ?? 0;
        const y = pad.axes[1] ?? 0;
        if (x < -STICK_DEADZONE) active.add("ArrowLeft");
        if (x > STICK_DEADZONE) active.add("ArrowRight");
        if (y < -STICK_DEADZONE) active.add("ArrowUp");
        if (y > STICK_DEADZONE) active.add("ArrowDown");
      }

      for (const key of active) {
        const state = held[key];
        if (!state) {
          held[key] = { since: now, last: now };
          press(key);
        } else if (
          key.startsWith("Arrow") &&
          now - state.since > REPEAT_DELAY_MS &&
          now - state.last >= REPEAT_EVERY_MS
        ) {
          state.last = now;
          press(key);
        }
      }

      for (const key of Object.keys(held)) {
        if (!active.has(key)) delete held[key];
      }

      frame = requestAnimationFrame(poll);
    }

    frame = requestAnimationFrame(poll);
    return () => cancelAnimationFrame(frame);
  }, []);
}