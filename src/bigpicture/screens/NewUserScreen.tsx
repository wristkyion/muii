import { useEffect, useState } from "react";
import { useApp } from "../AppState";
import { PinPad } from "../components/PinPad";
import { controllerStyleList } from "../controllerStyles";
import { makePin, type PinRecord } from "../pin";
import { avatarColors } from "../state";

// On-screen keyboard layout. Rows are navigated with the arrow keys.
const KEYS: string[][] = [
  ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"],
  ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
  ["a", "s", "d", "f", "g", "h", "j", "k", "l"],
  ["z", "x", "c", "v", "b", "n", "m"],
  ["SPACE", "DEL", "NEXT"],
];

const KEY_LABEL: Record<string, string> = { SPACE: "Space", DEL: "Delete", NEXT: "Next" };
const MAX_NAME = 16;

type Pos = { row: number; col: number };

function move(p: Pos, dRow: number, dCol: number): Pos {
  const row = Math.min(Math.max(p.row + dRow, 0), KEYS.length - 1);
  const col = Math.min(Math.max(p.col + dCol, 0), KEYS[row].length - 1);
  return { row, col };
}

type Step = "name" | "custom" | "pin" | "confirm";

export function NewUserScreen({ allowBack }: { allowBack: boolean }) {
  const { createProfile, cancelAddUser, devOpen } = useApp();

  const [step, setStep] = useState<Step>("name");
  const [name, setName] = useState("");
  const [pos, setPos] = useState<Pos>({ row: 0, col: 0 });
  const [customRow, setCustomRow] = useState(0); // 0 color, 1 style, 2 PIN lock, 3 create
  const [colorIndex, setColorIndex] = useState(0);
  const [styleIndex, setStyleIndex] = useState(0);
  const [usePin, setUsePin] = useState(false);
  const [firstPin, setFirstPin] = useState("");
  const [pinMessage, setPinMessage] = useState<string | undefined>();

  const colorValue = avatarColors[colorIndex];
  const styleId = controllerStyleList[styleIndex].id;

  useEffect(() => {
    if (devOpen) return;
    if (step !== "name" && step !== "custom") return;

    const addChar = (ch: string) => setName((n) => (n.length < MAX_NAME ? n + ch : n));

    const press = (key: string) => {
      if (key === "SPACE") addChar(" ");
      else if (key === "DEL") setName((n) => n.slice(0, -1));
      else if (key === "NEXT") {
        if (name.trim()) setStep("custom");
      } else addChar(key);
    };

    const finish = () => {
      if (usePin) {
        setPinMessage(undefined);
        setStep("pin");
      } else {
        createProfile(name.trim(), colorValue, styleId);
      }
    };

    function onKey(e: KeyboardEvent) {
      if (step === "name") {
        if (e.key === "ArrowUp") setPos((p) => move(p, -1, 0));
        else if (e.key === "ArrowDown") setPos((p) => move(p, 1, 0));
        else if (e.key === "ArrowLeft") setPos((p) => move(p, 0, -1));
        else if (e.key === "ArrowRight") setPos((p) => move(p, 0, 1));
        else if (e.key === "Enter") press(KEYS[pos.row][pos.col]);
        else if (e.key === "Backspace") setName((n) => n.slice(0, -1));
        else if (e.key === "Escape") {
          if (allowBack) cancelAddUser();
        } else if (e.key.length === 1 && /^[a-z0-9 ]$/i.test(e.key)) addChar(e.key);
        return;
      }

      // Customize step
      if (e.key === "ArrowUp") setCustomRow((r) => Math.max(r - 1, 0));
      else if (e.key === "ArrowDown") setCustomRow((r) => Math.min(r + 1, 3));
      else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        const dir = e.key === "ArrowLeft" ? -1 : 1;
        if (customRow === 0)
          setColorIndex((i) => (i + dir + avatarColors.length) % avatarColors.length);
        if (customRow === 1)
          setStyleIndex((i) => (i + dir + controllerStyleList.length) % controllerStyleList.length);
        if (customRow === 2) setUsePin((v) => !v);
      } else if (e.key === "Enter") {
        if (customRow === 1) setStyleIndex((i) => (i + 1) % controllerStyleList.length);
        if (customRow === 2) setUsePin((v) => !v);
        if (customRow === 3) finish();
      } else if (e.key === "Escape" || e.key === "Backspace") {
        setStep("name");
      }
    }

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [
    devOpen, step, pos, name, customRow, colorIndex, styleIndex, usePin,
    allowBack, cancelAddUser, createProfile, colorValue, styleId,
  ]);

  const onPinEntered = (pin: string) => {
    setFirstPin(pin);
    setPinMessage(undefined);
    setStep("confirm");
  };

  const onPinConfirmed = async (pin: string) => {
    if (pin !== firstPin) {
      setPinMessage("PINs did not match, try again");
      setFirstPin("");
      setStep("pin");
      return;
    }
    const record: PinRecord = await makePin(pin);
    createProfile(name.trim(), colorValue, styleId, record);
  };

  if (step === "pin") {
    return (
      <PinPad
        title="Set a PIN"
        message={pinMessage}
        onComplete={onPinEntered}
        onCancel={() => setStep("custom")}
      />
    );
  }

  if (step === "confirm") {
    return (
      <PinPad
        title="Confirm your PIN"
        onComplete={onPinConfirmed}
        onCancel={() => setStep("pin")}
      />
    );
  }

  return (
    <section className="auth newuser">
      {step === "name" ? (
        <>
          <h1 className="auth-title">Create your profile</h1>
          <div className="auth-name">
            {name || <span className="auth-placeholder">Enter a name</span>}
          </div>
          <div className="osk">
            {KEYS.map((row, ri) => (
              <div key={ri} className="osk-row">
                {row.map((k, ci) => (
                  <div
                    key={k}
                    className={`osk-key ${k.length > 1 ? "wide" : ""} ${
                      pos.row === ri && pos.col === ci ? "focused" : ""
                    }`}
                  >
                    {KEY_LABEL[k] ?? k}
                  </div>
                ))}
              </div>
            ))}
          </div>
          {allowBack && <p className="auth-hint">Esc to cancel</p>}
        </>
      ) : (
        <>
          <h1 className="auth-title">Make it yours</h1>
          <div className="custom">
            <div className={`custom-row ${customRow === 0 ? "focused" : ""}`}>
              <span className="custom-label">Avatar color</span>
              <div className="swatches">
                {avatarColors.map((c, i) => (
                  <span
                    key={c}
                    className={`swatch ${i === colorIndex ? "selected" : ""}`}
                    style={{ background: c }}
                  />
                ))}
              </div>
            </div>
            <div className={`custom-row ${customRow === 1 ? "focused" : ""}`}>
              <span className="custom-label">Controller style</span>
              <span className="custom-value">{controllerStyleList[styleIndex].label}</span>
            </div>
            <div className={`custom-row ${customRow === 2 ? "focused" : ""}`}>
              <span className="custom-label">PIN lock</span>
              <span className="custom-value">{usePin ? "On" : "Off"}</span>
            </div>
            <div className={`custom-row create ${customRow === 3 ? "focused" : ""}`}>
              Create profile
            </div>
          </div>
        </>
      )}
    </section>
  );
}