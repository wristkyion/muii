import { useState } from "react";
import { useApp } from "../AppState";
import { PinPad } from "../components/PinPad";
import { controllerStyleList, nextStyle } from "../controllerStyles";
import { checkPin, makePin } from "../pin";
import { useListNav } from "../useListNav";

type Props = {
  active: boolean;
  onBack: () => void;
};

type Kind = "set" | "change" | "remove";
type Flow = {
  kind: Kind;
  stage: "verify" | "new" | "confirm";
  first?: string;
  message?: string;
};

export function SettingsScreen({ active, onBack }: Props) {
  const {
    activeProfile, controllerStyle, setControllerStyle,
    devUnlocked, setDevOpen, logout, setPin,
  } = useApp();

  const [flow, setFlow] = useState<Flow | null>(null);

  const hasPin = !!activeProfile?.pin;
  const styleLabel = controllerStyleList.find((s) => s.id === controllerStyle)?.label;

  const startFlow = (kind: Kind) =>
    setFlow({ kind, stage: kind === "set" ? "new" : "verify" });

  const pinItems = hasPin
    ? [
        { label: "Change PIN", value: "On", run: () => startFlow("change") },
        { label: "Remove PIN", value: "On", run: () => startFlow("remove") },
      ]
    : [{ label: "Set PIN", value: "Off", run: () => startFlow("set") }];

  const items = [
    { label: "Profile", value: activeProfile?.name ?? "None", run: () => logout() },
    ...pinItems,
    {
      label: "Controller style",
      value: styleLabel,
      run: () => setControllerStyle(nextStyle(controllerStyle)),
    },
    { label: "Theme", value: "Dark (light in beta)", run: () => {} },
    {
      label: "Developer tools",
      value: devUnlocked ? "Open panel" : "Locked",
      run: () => {
        if (devUnlocked) setDevOpen(true);
      },
    },
    { label: "About", value: "muii 0.0.1a (alpha)", run: () => {} },
  ];

  const { index } = useListNav({
    active: active && !flow,
    count: items.length,
    vertical: true,
    onActivate: (i) => items[i].run(),
    onBack,
  });

  async function onPin(pin: string) {
    if (!flow || !activeProfile) return;

    if (flow.stage === "verify") {
      const ok = activeProfile.pin ? await checkPin(pin, activeProfile.pin) : false;
      if (!ok) {
        setFlow({ ...flow, message: "Wrong PIN, try again" });
        return;
      }
      if (flow.kind === "remove") {
        setPin(activeProfile.id, null);
        setFlow(null);
        return;
      }
      setFlow({ ...flow, stage: "new", message: undefined });
      return;
    }

    if (flow.stage === "new") {
      setFlow({ ...flow, stage: "confirm", first: pin, message: undefined });
      return;
    }

    // Confirm stage
    if (pin !== flow.first) {
      setFlow({ ...flow, stage: "new", first: undefined, message: "PINs did not match" });
      return;
    }
    setPin(activeProfile.id, await makePin(pin));
    setFlow(null);
  }

  if (flow) {
    const title =
      flow.stage === "verify"
        ? "Enter current PIN"
        : flow.stage === "new"
          ? "Enter new PIN"
          : "Confirm new PIN";

    return (
      <PinPad
        title={title}
        message={flow.message}
        onComplete={onPin}
        onCancel={() => setFlow(null)}
      />
    );
  }

  return (
    <section className="bp-screen">
      <h1 className="bp-title">Settings</h1>
      <div className="bp-list">
        {items.map((item, i) => (
          <div
            key={item.label}
            className={`bp-list-item ${active && i === index ? "focused" : ""}`}
          >
            <span>{item.label}</span>
            <span className="bp-sub">{item.value}</span>
          </div>
        ))}
      </div>
    </section>
  );
}