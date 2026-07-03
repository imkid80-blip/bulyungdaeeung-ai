// Created: 2026-07-02 15:52:50
// Design Ref: docs/02-design/features/bulyungdaeeung.design.md #9.2 (frontend services -> Backend API)
// Fetch wrapper: attaches the JWT, normalizes errors to i18n keys.
import type { ApiErrorBody } from "../../types";

const BASE_URL: string = import.meta.env.VITE_API_URL ?? "";

let accessToken: string | null = sessionStorage.getItem("access_token");

export function setToken(token: string | null): void {
  accessToken = token;
  if (token) sessionStorage.setItem("access_token", token);
  else sessionStorage.removeItem("access_token");
}

export function getToken(): string | null {
  return accessToken;
}

export class ApiError extends Error {
  code: string;
  status: number;
  details?: Record<string, unknown>;

  constructor(code: string, messageKey: string, status: number, details?: Record<string, unknown>) {
    super(messageKey);
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

async function parseError(res: Response): Promise<ApiError> {
  try {
    const body = (await res.json()) as ApiErrorBody;
    return new ApiError(body.error.code, body.error.message, res.status, body.error.details);
  } catch {
    return new ApiError("INTERNAL_ERROR", "INTERNAL_SERVER_ERROR", res.status);
  }
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  if (accessToken) headers.set("Authorization", `Bearer ${accessToken}`);

  let res: Response;
  try {
    res = await fetch(`${BASE_URL}${path}`, { ...init, headers });
  } catch {
    throw new ApiError("NETWORK_ERROR", "NETWORK_ERROR", 0);
  }
  if (!res.ok) throw await parseError(res);
  return (await res.json()) as T;
}

export async function apiFetchJson<T>(path: string, method: string, body: unknown): Promise<T> {
  return apiFetch<T>(path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

/** Download a CSV endpoint as a file via a temporary anchor element. */
export async function apiDownloadCsv(path: string, filename: string): Promise<void> {
  const headers = new Headers();
  if (accessToken) headers.set("Authorization", `Bearer ${accessToken}`);
  let res: Response;
  try {
    res = await fetch(`${BASE_URL}${path}`, { headers });
  } catch {
    throw new ApiError("NETWORK_ERROR", "NETWORK_ERROR", 0);
  }
  if (!res.ok) throw await parseError(res);
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
