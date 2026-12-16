import { useEffect, useState } from "react";
import { useDevFlags } from "./devFlags";
import "./assets/dev.css";

// Small corner readouts for testing: frame rate and the last key or button pressed
export function DevOverlay() {
  const flags = useDevFlags();
  const [fps, setFps] = useState(0);
  const [lastKey, setLastKey] = useState("");

  useEffect(() => {
    if (!flags.fps) return;
    let frames = 0;
    let last = performance.now();
    let raf = 0;

    const loop = (now: number) => {
      frames++;
      if (now - last >= 1000) {
        setFps(Math.round((frames * 1000) / (now - last)));
        frames = 0;
        last = now;
      }
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [flags.fps]);

  useEffect(() => {
    if (!flags.inputDebug) return;
    const onKey = (e: KeyboardEvent) => setLastKey(e.key);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [flags.inputDebug]);

  if (!flags.fps && !flags.inputDebug) return null;

  return (
    <div className="dev-overlay">
      {flags.fps && <div>FPS {fps}</div>}
      {flags.inputDebug && <div>Last input: {lastKey || "-"}</div>}
    </div>
  );
}