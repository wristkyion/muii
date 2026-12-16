import { useEffect, useState } from "react";
import "../assets/keyboard.css";

type Action = "shift" | "symbols" | "space" | "del" | "done";
type Cell = { label: string; text?: string; action?: Action; span: number };
type Pos = { row: number; col: number };

const LETTER_ROWS = ["1234567890", "qwertyuiop", "asdfghjkl'", "zxcvbnm,.?"];
const SYMBOL_ROWS = ["!@#$%^&*()", "-_=+[]{}?%", ":;~|\\/\"'<>", "?.,!@#$%&*"];

const ALLOWED = /^[a-z0-9 :\\\/._()\-'\/]$/i;

function clamp(n: number, min: number, max: number) {
  return Math.min(Math.max(n, min), max);
}

// Builds the rows: character rows, then the bottom action row, then Done
function buildRows(caps: boolean, symbols: boolean): Cell[][] {
  const source = symbols ? SYMBOL_ROWS : LETTER_ROWS;

  const body: Cell[][] = source.map((row) =>
    row.split("").map((ch): Cell => {
      const text = caps && !symbols ? ch.toUpperCase() : ch;
      return { label: text, text, span: 1 };
    })
  );

  const bottom: Cell[] = [
    { label: "Shift", action: "shift", span: 2 },
    { label: symbols ? "ABC" : "@#!", action: "symbols", span: 2 },
    { label: "Space", action: "space", span: 4 },
    { label: "Delete", action: "del", span: 2 },
  ];

  const done: Cell[] = [{ label: "Done", action: "done", span: 10 }];

  return [...body, bottom, done];
}

type Props = {
  value: string;
  maxLength: number;
  symbols?: boolean;
  active: boolean;
  onChange: (value: string) => void;
  onNext: () => void;
  onCancel?: () => void;
};

export function OnScreenKeyboard({
  value,
  maxLength,
  symbols: startSymbols = false,
  active,
  onChange,
  onNext,
  onCancel,
}: Props) {
  const [symbols, setSymbols] = useState(startSymbols);
  const [caps, setCaps] = useState(false);
  const [pos, setPos] = useState<Pos>({ row: 0, col: 0 });

  const rows = buildRows(caps, symbols);

  useEffect(() => {
    if (!active) return;

    const current = buildRows(caps, symbols);

    const add = (ch: string) => {
      if (value.length < maxLength) onChange(value + ch);
    };

    const press = (cell: Cell) => {
      switch (cell.action) {
        case "shift":
          setCaps((c) => !c);
          return;
        case "symbols":
          setSymbols((s) => !s);
          return;
        case "space":
          add(" ");
          return;
        case "del":
          onChange(value.slice(0, -1));
          return;
        case "done":
          onNext();
          return;
        default:
          if (cell.text) add(cell.text);
      }
    };

    function onKey(e: KeyboardEvent) {
      // Modal: while the keyboard is open, it handles every key
      e.stopImmediatePropagation();
      if (e.key === "ArrowUp" || e.key === "ArrowDown") {
        const dr = e.key === "ArrowUp" ? -1 : 1;
        setPos((p) => {
          const row = clamp(p.row + dr, 0, current.length - 1);
          return { row, col: Math.min(p.col, current[row].length - 1) };
        });
      } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        const dc = e.key === "ArrowLeft" ? -1 : 1;
        setPos((p) => ({
          row: p.row,
          col: clamp(p.col + dc, 0, current[p.row].length - 1),
        }));
      } else if (e.key === "Enter") {
        const cell = current[pos.row]?.[pos.col];
        if (cell) press(cell);
      } else if (e.key === "Backspace") {
        onChange(value.slice(0, -1));
      } else if (e.key === "Escape") {
        onCancel?.();
      } else if (e.key.length === 1 && ALLOWED.test(e.key)) {
        add(e.key);
      }
    }

    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [active, value, maxLength, pos, caps, symbols, onChange, onNext, onCancel]);

  return (
    <div className="ps-osk">
      <span className="ps-osk-close">✕</span>

      {rows.map((row, r) => (
        <div key={r} className="ps-osk-row">
          {row.map((cell, c) => {
            const focused = active && pos.row === r && pos.col === c;
            const on =
              (cell.action === "shift" && caps) || (cell.action === "symbols" && symbols);

            return (
              <div
                key={`${r}-${c}`}
                className={`ps-osk-key ${cell.action ? "action" : ""} ${
                  cell.action === "done" ? "done" : ""
                } ${on ? "on" : ""} ${focused ? "focused" : ""}`}
                style={{ flex: `${cell.span} 1 0` }}
              >
                {cell.label}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}