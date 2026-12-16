import { useEffect, useState } from "react";
import { useTextInput } from "../TextInput";
import { addItem, kindLabel, type ItemKind } from "../library";

const KINDS: ItemKind[] = ["game", "app", "media"];
type Row = "type" | "name" | "path" | "save" | "cancel";
const FIELD_CHARS = /^[a-z0-9 :\\\/._()\-]$/i;

type Props = {
  askKind: boolean;
  initialKind: ItemKind;
  onDone: () => void;
};

export function AddScreen({ askKind, initialKind, onDone }: Props) {
  const { open, isOpen } = useTextInput();

  const [kind, setKind] = useState<ItemKind>(initialKind);
  const [name, setName] = useState("");
  const [path, setPath] = useState("");
  const [rowIndex, setRowIndex] = useState(0);

  const rows: Row[] = askKind
    ? ["type", "name", "path", "save", "cancel"]
    : ["name", "path", "save", "cancel"];
  const current = rows[Math.min(rowIndex, rows.length - 1)];

  const cycleKind = (dir: number) =>
    setKind((k) => KINDS[(KINDS.indexOf(k) + dir + KINDS.length) % KINDS.length]);

  const editField = (field: "name" | "path", startChar = "") => {
    const isName = field === "name";
    open({
      title: isName ? "Name" : "File path",
      initial: (isName ? name : path) + startChar,
      maxLength: isName ? 24 : 260,
      symbols: !isName,
      onChange: isName ? setName : setPath,
      onDone: () => {},
    });
  };

  const save = () => {
    if (!name.trim()) return;
    addItem({ kind, title: name, path });
    onDone();
  };

  useEffect(() => {
    if (isOpen) return;

    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowUp") {
        setRowIndex((i) => Math.max(i - 1, 0));
      } else if (e.key === "ArrowDown") {
        setRowIndex((i) => Math.min(i + 1, rows.length - 1));
      } else if (e.key === "ArrowLeft" && current === "type") {
        cycleKind(-1);
      } else if (e.key === "ArrowRight" && current === "type") {
        cycleKind(1);
      } else if (e.key === "Enter") {
        if (current === "type") cycleKind(1);
        else if (current === "name" || current === "path") editField(current);
        else if (current === "save") save();
        else onDone();
      } else if (e.key === "Escape") {
        onDone();
      } else if (
        (current === "name" || current === "path") &&
        e.key.length === 1 &&
        FIELD_CHARS.test(e.key)
      ) {
        // Typing on a field opens the keyboard with that character
        editField(current, e.key);
      }
    }

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, rows.length, current, kind, name, path, open, onDone]);

  return (
    <section className="auth add">
      <h1 className="auth-title">New {kindLabel[kind].toLowerCase()}</h1>

      <div className="add-form">
        {rows.map((r) => {
          const focus = r === current ? "focused" : "";

          if (r === "type") {
            return (
              <div key={r} className={`add-row ${focus}`}>
                <span className="add-label">Type</span>
                <span className="add-value">‹ {kindLabel[kind]} ›</span>
              </div>
            );
          }
          if (r === "name") {
            return (
              <div key={r} className={`add-row ${focus}`}>
                <span className="add-label">Name</span>
                <span className={`add-value ${name ? "" : "placeholder"}`}>
                  {name || "Enter a name"}
                </span>
              </div>
            );
          }
          if (r === "path") {
            return (
              <div key={r} className={`add-row ${focus}`}>
                <span className="add-label">Path</span>
                <span className={`add-value ${path ? "" : "placeholder"}`}>
                  {path || "Optional"}
                </span>
              </div>
            );
          }
          if (r === "save") {
            return (
              <div key={r} className={`add-row primary ${focus}`}>
                Save
              </div>
            );
          }
          return (
            <div key={r} className={`add-row center ${focus}`}>
              Cancel
            </div>
          );
        })}
      </div>

      <p className="auth-hint">↑ ↓ Move · Enter Select · Esc Cancel</p>
    </section>
  );
}