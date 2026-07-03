// Created: 2026-07-03 12:21:54
// Design Ref: mobile-web-app design doc #5.4 S-001M (mobile login screen)
import ErrorBanner from "../../components/ErrorBanner";
import { t } from "../../i18n";
import { useLogin } from "./useLogin";

export default function LoginFormMobile({ onLoggedIn }: { onLoggedIn: () => void }) {
  const { email, setEmail, password, setPassword, errorKey, loading, handleSubmit } = useLogin(onLoggedIn);

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
      <div className="w-full max-w-[340px] rounded-[20px] bg-white px-6 py-9 shadow-sm">
        <div className="mb-5 flex justify-center">
          <div className="flex h-[52px] w-[52px] items-center justify-center rounded-[14px] bg-blue-600">
            <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6 text-white">
              <path
                d="M4 12l5 5L20 6"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
        <h1 className="text-center text-lg font-bold text-slate-800">{t("login.title")}</h1>
        <p className="mb-5 text-center text-xs text-slate-400">{t("app.title")}</p>
        <ErrorBanner messageKey={errorKey} />
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email-m" className="mb-1 block text-[13px] font-medium text-slate-600">
              {t("login.email")}
            </label>
            <input
              id="email-m"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-[10px] border border-slate-300 px-3.5 py-3 text-[15px] focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="password-m" className="mb-1 block text-[13px] font-medium text-slate-600">
              {t("login.password")}
            </label>
            <input
              id="password-m"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-[10px] border border-slate-300 px-3.5 py-3 text-[15px] focus:border-blue-500 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-[10px] bg-blue-600 py-3.5 text-[15px] font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? t("login.loading") : t("login.submit")}
          </button>
        </form>
      </div>
    </div>
  );
}
