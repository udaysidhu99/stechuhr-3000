import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { fetchSettings } from "../db";
import { setSoundEnabled } from "../lib/sound";
import type { Settings } from "../types";

interface SettingsContextValue {
  settings: Settings | null;
  reloadSettings: () => Promise<void>;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings | null>(null);

  const reloadSettings = useCallback(async () => {
    const s = await fetchSettings();
    setSettings(s);
  }, []);

  useEffect(() => {
    reloadSettings();
  }, [reloadSettings]);

  useEffect(() => {
    if (settings) setSoundEnabled(settings.sound_enabled);
  }, [settings]);

  return (
    <SettingsContext.Provider value={{ settings, reloadSettings }}>{children}</SettingsContext.Provider>
  );
}

export function useSettingsContext() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettingsContext must be used within SettingsProvider");
  return ctx;
}
