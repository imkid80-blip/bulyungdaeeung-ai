// Created: 2026-07-02 15:53:45
// Design Ref: docs/02-design/features/bulyungdaeeung.design.md #4.2 POST /api/auth/login
import { apiFetchJson, setToken } from "./client";

interface LoginResponse {
  data: { access_token: string; token_type: string };
}

export async function login(email: string, password: string): Promise<void> {
  const res = await apiFetchJson<LoginResponse>("/api/auth/login", "POST", { email, password });
  setToken(res.data.access_token);
}

export function logout(): void {
  setToken(null);
}
