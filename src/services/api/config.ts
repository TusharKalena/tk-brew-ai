import type { DataSource } from "@/types/api";

/** Base URL of the FastAPI backend. Set VITE_API_BASE_URL in .env to change the default. */
export const DEFAULT_API_BASE_URL: string =
  (import.meta.env["VITE_API_BASE_URL"] as string | undefined) ?? "http://localhost:8000";

/** Set VITE_USE_MOCK=false to start against the real backend. */
export const DEFAULT_DATA_SOURCE: DataSource =
  import.meta.env["VITE_USE_MOCK"] === "false" ? "live" : "mock";

export const REQUEST_TIMEOUT_MS = 15_000;

export const APP_VERSION = "0.1.0";

export function normalizeBaseUrl(url: string): string {
  return url.trim().replace(/\/+$/, "");
}
