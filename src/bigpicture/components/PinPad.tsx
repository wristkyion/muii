import { useEffect, useState } from "react";
import { useApp } from "../AppState";

const LENGTH = 4;

// Keypad layout. An empty string is a blank cell.
const KEYS = [
  ["1", "2", "3"],
  ["4", "5", "6"],
  ["7", "8", "9"],
  ["", "0", "DEL"],
];

type Pos = { row: number; col: number };

function move(p: Pos, dRow: number, dCol: number): Pos {
  const row = Math.min(Math.max(p.row + dRow, 0), KEYS.length - 1);
  const col = Math.min(Math.max(p.col + dCol, 0), KEYS[row].length - 1);
  return { row, col };
}

type Props = {
  title: string;
  message?: string;
  onComplete: (pin: string) => void;
  onCancel?: () => void;
};

export function PinPad({ title, message, onComplete, onCancel }: Props) {
  const { devOpen } = useApp();
  const [pin, setPin] = useState("");
  const [pos, setPos] = useState<Pos>({ row: 0, col: 0 });

  // Submit automatically once all digits are entered
  useEffect(() => {
    if (pin.length !== LENGTH) return;
    const timer = window.setTimeout(() => {
      onComplete(pin);
      setPin("");
    }, 150);
    return () => window.clearTimeout(timer);
  }, [pin]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (devOpen) return;

    const addDigit = (d: string) => setPin((p) => (p.length < LENGTH ? p + d : p));

    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowUp") setPos((p) => move(p, -1, 0));
      else if (e.key === "ArrowDown") setPos((p) => move(p, 1, 0));
      else if (e.key === "ArrowLeft") setPos((p) => move(p, 0, -1));
      else if (e.key === "ArrowRight") setPos((p) => move(p, 0, 1));
      else if (e.key === "Enter") {
        const key = KEYS[pos.row][pos.col];
        if (key === "DEL") setPin((p) => p.slice(0, -1));
        else if (key) addDigit(key);
      } else if (e.key === "Backspace") setPin((p) => p.slice(0, -1));
      else if (e.key === "Escape") onCancel?.();
      else if (/^[0-9]$/.test(e.key)) addDigit(e.key);
    }

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [devOpen, pos, onCancel]);

  return (
    <section className="auth pin">
      <h1 className="auth-title">{title}</h1>
      {message && <p className="pin-msg">{message}</p>}

      <div className="pin-dots">
        {Array.from({ length: LENGTH }, (_, i) => (
          <span key={i} className={`pin-dot ${i < pin.length ? "filled" : ""}`} />
        ))}
      </div>

      <div className="osk">
        {KEYS.map((row, r) => (
          <div key={r} className="osk-row">
            {row.map((k, c) => (
              <div
                key={c}
                className={`osk-key ${k === "" ? "blank" : ""} ${
                  pos.row === r && pos.col === c ? "focused" : ""
                }`}
              >
                {k === "DEL" ? "Del" : k}
              </div>
            ))}
          </div>
        ))}
      </div>

      {onCancel && <p className="auth-hint">Esc to cancel</p>}
    </section>
  );
}