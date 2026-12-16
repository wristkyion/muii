import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { OnScreenKeyboard } from "./components/OnScreenKeyboard";

export type TextConfig = {
  title: string;
  initial: string;
  maxLength: number;
  symbols?: boolean;
  onChange: (value: string) => void;
  onDone: () => void;
  onCancel?: () => void;
};

type Ctx = {
  open: (config: TextConfig) => void;
  isOpen: boolean;
};

const TextContext = createContext<Ctx | null>(null);

export function useTextInput(): Ctx {
  const ctx = useContext(TextContext);
  if (!ctx) throw new Error("useTextInput must be used inside TextInputProvider");
  return ctx;
}

type Active = TextConfig & { id: number };

export function TextInputProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<Active | null>(null);

  const open = useCallback((c: TextConfig) => {
    setConfig({ ...c, id: Math.random() });
  }, []);

  const close = useCallback(() => setConfig(null), []);

  const value = useMemo(() => ({ open, isOpen: config !== null }), [open, config]);

  return (
    <TextContext.Provider value={value}>
      {children}
      {config && <TextOverlay key={config.id} config={config} onClose={close} />}
    </TextContext.Provider>
  );
}

function TextOverlay({ config, onClose }: { config: Active; onClose: () => void }) {
  const [value, setValue] = useState(config.initial);

  const change = (v: string) => {
    setValue(v);
    config.onChange(v);
  };

  const done = () => {
    config.onDone();
    onClose();
  };

  const cancel = () => {
    config.onCancel?.();
    onClose();
  };

  return (
    <div className="kb-backdrop">
      <div className="kb-box">
        <div className="kb-title">{config.title}</div>
        <div className="kb-preview">
          {value || <span className="kb-placeholder">Type here</span>}
        </div>
        <OnScreenKeyboard
          value={value}
          maxLength={config.maxLength}
          symbols={config.symbols}
          active
          onChange={change}
          onNext={done}
          onCancel={cancel}
        />
      </div>
    </div>
  );
}