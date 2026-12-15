import type { DailyBrewApi, DataSource } from "@/types/api";
import { createLiveApi } from "./api/live";
import { mockApi } from "./mock";

/** The single switch between demo data and the real backend. */
export function getApi(source: DataSource, getBaseUrl: () => string): DailyBrewApi {
  return source === "mock" ? mockApi : createLiveApi(getBaseUrl);
}
