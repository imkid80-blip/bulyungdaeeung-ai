// Created: 2026-07-03 12:19:04
// Design Ref: mobile-web-app design doc #5.3 Component List (useLogin, shared by desktop and mobile)
import { FormEvent, useState } from "react";
import { login } from "../../services/api/auth";
import { ApiError } from "../../services/api/client";

export function useLogin(onLoggedIn: () => void) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorKey, setErrorKey] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorKey(null);
    setLoading(true);
    try {
      await login(email, password);
      onLoggedIn();
    } catch (err) {
      setErrorKey(err instanceof ApiError ? err.message : "error.generic");
    } finally {
      setLoading(false);
    }
  }

  return { email, setEmail, password, setPassword, errorKey, loading, handleSubmit };
}
