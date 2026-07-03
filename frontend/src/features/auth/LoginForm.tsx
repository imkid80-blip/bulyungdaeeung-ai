// Created: 2026-07-03 12:19:45
// Design Ref: mobile-web-app design doc #9.4 (LoginForm refactored to use shared useLogin hook)
import ErrorBanner from "../../components/ErrorBanner";
import { t } from "../../i18n";
import { useLogin } from "./useLogin";

export default function LoginForm({ onLoggedIn }: { onLoggedIn: () => void }) {
  const { email, setEmail, password, setPassword, errorKey, loading, handleSubmit } = useLogin(onLoggedIn);

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100">
      <div className="w-full max-w-sm rounded-lg bg-white p-8 shadow">
        <h1 className="mb-6 text-center text-xl font-bold text-slate-800">{t("login.title")}</h1>
        <ErrorBanner messageKey={errorKey} />
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-medium text-slate-600">
              {t("login.email")}
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="password" className="mb-1 block text-sm font-medium text-slate-600">
              {t("login.password")}
            </label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded bg-blue-600 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? t("login.loading") : t("login.submit")}
          </button>
        </form>
      </div>
    </div>
  );
}
