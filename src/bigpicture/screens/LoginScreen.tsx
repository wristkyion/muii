import { useState } from "react";
import { useApp } from "../AppState";
import { PinPad } from "../components/PinPad";
import { checkPin } from "../pin";
import type { Profile } from "../state";
import { useListNav } from "../useListNav";

export function LoginScreen() {
  const { profiles, lastActiveId, login, startAddUser, devOpen } = useApp();
  const [pinFor, setPinFor] = useState<Profile | null>(null);
  const [message, setMessage] = useState<string | undefined>();

  // The last used profile goes first, so it's selected when the screen opens
  const ordered = [...profiles].sort((a, b) =>
    a.id === lastActiveId ? -1 : b.id === lastActiveId ? 1 : 0
  );

  const items = [
    ...ordered.map((p) => ({
      id: p.id,
      label: p.name,
      color: p.color as string | null,
      run: () => {
        if (p.pin) {
          setMessage(undefined);
          setPinFor(p);
        } else {
          login(p.id);
        }
      },
    })),
    { id: "add", label: "Add user", color: null, run: () => startAddUser() },
  ];

  const { index } = useListNav({
    active: !devOpen && !pinFor,
    count: items.length,
    vertical: true,
    onActivate: (i) => items[i].run(),
    onBack: () => {},
  });

  if (pinFor) {
    const target = pinFor;
    return (
      <PinPad
        title={`PIN for ${target.name}`}
        message={message}
        onCancel={() => setPinFor(null)}
        onComplete={async (pin) => {
          if (target.pin && (await checkPin(pin, target.pin))) {
            login(target.id);
          } else {
            setMessage("Wrong PIN, try again");
          }
        }}
      />
    );
  }

  return (
    <section className="auth">
      <h1 className="auth-title">Who is playing?</h1>
      <div className="auth-list">
        {items.map((item, i) => (
          <div
            key={item.id}
            className={`auth-item ${i === index && !devOpen ? "focused" : ""}`}
          >
            {item.color ? (
              <span className="auth-avatar" style={{ background: item.color }}>
                {item.label.charAt(0).toUpperCase()}
              </span>
            ) : (
              <span className="auth-avatar add">+</span>
            )}
            <span>{item.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}