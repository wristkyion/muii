import { useEffect, useState } from "react";
import { useApp } from "../AppState";
import { PinPad } from "../components/PinPad";
import { controllerStyleList } from "../controllerStyles";
import { makePin, type PinRecord } from "../pin";
import { avatarColors } from "../state";
import { useTextInput } from "../TextInput";

const MAX_NAME = 16;

type Step = "name" | "custom" | "pin" | "confirm";

export function NewUserScreen({ allowBack }: { allowBack: boolean }) {
  const { createProfile, cancelAddUser, devOpen } = useApp();
  const { open, isOpen } = useTextInput();

  const [step, setStep] = useState<Step>("name");
  const [name, setName] = useState("");
  const [nameRow, setNameRow] = useState(0); // 0 = name field, 1 = Next
  const [customRow, setCustomRow] = useState(0); // 0 color, 1 style, 2 PIN lock, 3 create
  const [colorIndex, setColorIndex] = useState(0);
  const [styleIndex, setStyleIndex] = useState(0);
  const [usePin, setUsePin] = useState(false);
  const [firstPin, setFirstPin] = useState("");
  const [pinMessage, setPinMessage] = useState<string | undefined>();

  const colorValue = avatarColors[colorIndex];
  const styleId = controllerStyleList[styleIndex].id;

  const editName = (startChar = "") =>
    open({
      title: "Name",
      initial: name + startChar,
      maxLength: MAX_NAME,
      onChange: setName,
      onDone: () => {},
    });

  const finish = () => {
    if (usePin) {
      setPinMessage(undefined);
      setStep("pin");
    } else {
      createProfile(name.trim(), colorValue, styleId);
    }
  };

  useEffect(() => {
    if (devOpen || isOpen) return;
    if (step !== "name" && step !== "custom") return;

    function onKey(e: KeyboardEvent) {
      if (step === "name") {
        if (e.key === "ArrowUp") {
          setNameRow((r) => Math.max(r - 1, 0));
        } else if (e.key === "ArrowDown") {
          setNameRow((r) => Math.min(r + 1, 1));
        } else if (e.key === "Enter") {
          if (nameRow === 0) editName();
          else if (name.trim()) setStep("custom");
        } else if (e.key === "Escape") {
          if (allowBack) cancelAddUser();
        } else if (nameRow === 0 && e.key.length === 1 && /^[a-z0-9 ]$/i.test(e.key)) {
          editName(e.key);
        }
        return;
      }

      // Customize step
      if (e.key === "ArrowUp") {
        setCustomRow((r) => Math.max(r - 1, 0));
      } else if (e.key === "ArrowDown") {
        setCustomRow((r) => Math.min(r + 1, 3));
      } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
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
    devOpen, isOpen, step, nameRow, name, customRow, colorIndex, styleIndex,
    usePin, allowBack, cancelAddUser, createProfile, colorValue, styleId,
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

  if (step === "name") {
    return (
      <section className="auth newuser">
        <h1 className="auth-title">Create your profile</h1>

        <div className="add-form">
          <div className={`add-row ${nameRow === 0 ? "focused" : ""}`}>
            <span className="add-label">Name</span>
            <span className={`add-value ${name ? "" : "placeholder"}`}>
              {name || "Enter a name"}
            </span>
          </div>
          <div className={`add-row primary ${nameRow === 1 ? "focused" : ""}`}>Next</div>
        </div>

        {allowBack && <p className="auth-hint">Esc to cancel</p>}
      </section>
    );
  }

  return (
    <section className="auth newuser">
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
    </section>
  );
}