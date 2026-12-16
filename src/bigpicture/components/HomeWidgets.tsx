import { useEffect, useState } from "react";

// Sample numbers until the backend reads the real disk size
const SAMPLE_DISK = { totalGb: 1000, usedGb: 612 };

type Counts = { game: number; app: number; media: number };

export function ClockWidget({ focused }: { focused: boolean }) {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className={`widget ${focused ? "focused" : ""}`}>
      <span className="widget-label">Clock</span>
      <div>
        <div className="widget-big">
          {now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
        </div>
        <div className="widget-small">
          {now.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" })}
        </div>
      </div>
    </div>
  );
}

export function StorageWidget({ focused }: { focused: boolean }) {
  const pct = Math.round((SAMPLE_DISK.usedGb / SAMPLE_DISK.totalGb) * 100);
  const freeGb = SAMPLE_DISK.totalGb - SAMPLE_DISK.usedGb;

  return (
    <div className={`widget ${focused ? "focused" : ""}`}>
      <span className="widget-label">Storage</span>
      <div>
        <div className="widget-small">
          {freeGb} GB free of {SAMPLE_DISK.totalGb} GB
        </div>
        <div className="widget-bar">
          <span style={{ width: `${pct}%` }} />
        </div>
        <div className="widget-small">Sample data</div>
      </div>
    </div>
  );
}

export function LibraryWidget({ focused, counts }: { focused: boolean; counts: Counts }) {
  const total = counts.game + counts.app + counts.media;

  return (
    <div className={`widget ${focused ? "focused" : ""}`}>
      <span className="widget-label">Library</span>
      <div>
        <div className="widget-big">{total}</div>
        <div className="widget-small">
          {counts.game} games · {counts.app} apps · {counts.media} media
        </div>
      </div>
    </div>
  );
}