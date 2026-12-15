import { REQUEST_TIMEOUT_MS, normalizeBaseUrl } from "./config";

export type ApiErrorKind = "network" | "timeout" | "http" | "parse";

export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly status: number | undefined;

  constructor(kind: ApiErrorKind, message: string, status?: number) {
    super(message);
    this.name = "ApiError";
    this.kind = kind;
    this.status = status;
  }
}

interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  timeoutMs?: number;
}

/** FastAPI reports errors as { detail: string | [{ msg }] }. */
function readDetail(payload: unknown): string | undefined {
  if (typeof payload !== "object" || payload === null || !("detail" in payload)) return undefined;
  const detail = (payload as { detail: unknown }).detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    const first: unknown = detail[0];
    if (typeof first === "object" && first !== null && "msg" in first) {
      const msg = (first as { msg: unknown }).msg;
      if (typeof msg === "string") return msg;
    }
  }
  return undefined;
}

export function createApiClient(getBaseUrl: () => string) {
  return async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const { method = "GET", body, timeoutMs = REQUEST_TIMEOUT_MS } = options;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    let response: Response;
    try {
      const init: RequestInit = {
        method,
        signal: controller.signal,
        headers: { Accept: "application/json" },
      };
      if (body !== undefined) {
        init.headers = { Accept: "application/json", "Content-Type": "application/json" };
        init.body = JSON.stringify(body);
      }
      response = await fetch(`${normalizeBaseUrl(getBaseUrl())}${path}`, init);
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        throw new ApiError(
          "timeout",
          `The backend took longer than ${Math.round(timeoutMs / 1000)}s to respond.`,
        );
      }
      throw new ApiError(
        "network",
        "Couldn't reach the backend. Check that it is running and the API URL is correct.",
      );
    } finally {
      clearTimeout(timer);
    }

    if (response.status === 204) return undefined as T;

    let payload: unknown;
    try {
      const text = await response.text();
      payload = text ? JSON.parse(text) : undefined;
    } catch {
      throw new ApiError(
        "parse",
        "The backend sent a response that isn't valid JSON.",
        response.status,
      );
    }

    if (!response.ok) {
      throw new ApiError(
        "http",
        readDetail(payload) ?? `The backend returned an error (${response.status}).`,
        response.status,
      );
    }
    return payload as T;
  };
}

export function describeError(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  return "Something went wrong. Please try again.";
}
