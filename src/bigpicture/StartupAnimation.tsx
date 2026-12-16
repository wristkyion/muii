import { useEffect } from "react";

const DURATION_MS = 3200;

export function StartupAnimation({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const timer = window.setTimeout(onDone, DURATION_MS);
    window.addEventListener("keydown", onDone);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onDone);
    };
  }, [onDone]);

  return (
    <div className="startup" onClick={onDone}>
      <div className="startup-logo">muii</div>
      <div className="startup-bar">
        <span />
      </div>
    </div>
  );
}