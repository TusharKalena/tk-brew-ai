import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { getApi } from "@/services";
import { DEFAULT_API_BASE_URL, DEFAULT_DATA_SOURCE } from "@/services/api/config";
import type { DailyBrewApi, DataSource } from "@/types/api";

export interface AppSettings {
  dataSource: DataSource;
  apiBaseUrl: string;
  /** Open "AI Execution Details" on every new assistant answer. */
  expandExecutionDetails: boolean;
}

const DEFAULTS: AppSettings = {
  dataSource: DEFAULT_DATA_SOURCE,
  apiBaseUrl: DEFAULT_API_BASE_URL,
  expandExecutionDetails: false,
};

const STORAGE_KEY = "daily-brew-ai:settings";

interface AppSettingsContextValue {
  settings: AppSettings;
  updateSettings: (patch: Partial<AppSettings>) => void;
  resetSettings: () => void;
  api: DailyBrewApi;
  isDemo: boolean;
}

const AppSettingsContext = createContext<AppSettingsContextValue | null>(null);

function readStored(): Partial<AppSettings> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return {};
    const value = parsed as Record<string, unknown>;
    const result: Partial<AppSettings> = {};
    if (value["dataSource"] === "mock" || value["dataSource"] === "live")
      result.dataSource = value["dataSource"];
    if (typeof value["apiBaseUrl"] === "string" && value["apiBaseUrl"])
      result.apiBaseUrl = value["apiBaseUrl"];
    if (typeof value["expandExecutionDetails"] === "boolean") {
      result.expandExecutionDetails = value["expandExecutionDetails"];
    }
    return result;
  } catch {
    return {};
  }
}

export function AppSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>(DEFAULTS);
  const baseUrlRef = useRef(settings.apiBaseUrl);
  baseUrlRef.current = settings.apiBaseUrl;

  // Saved choices are read after the first paint so server and browser render the same page.
  useEffect(() => {
    setSettings((current) => ({ ...current, ...readStored() }));
  }, []);

  const persist = (next: AppSettings) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Storage can be unavailable (private mode); the setting still applies for this visit.
    }
  };

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((current) => {
      const next = { ...current, ...patch };
      persist(next);
      return next;
    });
  }, []);

  const resetSettings = useCallback(() => {
    persist(DEFAULTS);
    setSettings(DEFAULTS);
  }, []);

  const api = useMemo(
    () => getApi(settings.dataSource, () => baseUrlRef.current),
    [settings.dataSource],
  );

  const value = useMemo<AppSettingsContextValue>(
    () => ({
      settings,
      updateSettings,
      resetSettings,
      api,
      isDemo: settings.dataSource === "mock",
    }),
    [settings, updateSettings, resetSettings, api],
  );

  return <AppSettingsContext.Provider value={value}>{children}</AppSettingsContext.Provider>;
}

export function useAppSettings(): AppSettingsContextValue {
  const context = useContext(AppSettingsContext);
  if (!context) throw new Error("useAppSettings must be used inside AppSettingsProvider");
  return context;
}
