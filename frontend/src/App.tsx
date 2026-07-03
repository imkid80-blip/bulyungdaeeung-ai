// Created: 2026-07-03 12:24:46
// Design Ref: mobile-web-app design doc #2.1 Component Diagram (App.tsx responsive entry point)
import { useState } from "react";
import BottomTabBar from "./components/BottomTabBar";
import LoginForm from "./features/auth/LoginForm";
import LoginFormMobile from "./features/auth/LoginFormMobile";
import OptimizationPage from "./features/optimization/OptimizationPage";
import OptimizationPageMobile from "./features/optimization/mobile/OptimizationPageMobile";
import PredictionPage from "./features/prediction/PredictionPage";
import PredictionPageMobile from "./features/prediction/mobile/PredictionPageMobile";
import { useIsMobile } from "./hooks/useMediaQuery";
import { t } from "./i18n";
import { logout } from "./services/api/auth";
import { getToken } from "./services/api/client";

type Tab = "prediction" | "optimization";

export default function App() {
  const [loggedIn, setLoggedIn] = useState(() => getToken() !== null);
  const [tab, setTab] = useState<Tab>("prediction");
  const isMobile = useIsMobile();

  function handleLogout() {
    logout();
    setLoggedIn(false);
  }

  if (!loggedIn) {
    return isMobile ? (
      <LoginFormMobile onLoggedIn={() => setLoggedIn(true)} />
    ) : (
      <LoginForm onLoggedIn={() => setLoggedIn(true)} />
    );
  }

  if (isMobile) {
    return (
      <div className="flex min-h-screen flex-col bg-slate-100">
        <div className="flex-1">
          {tab === "prediction" ? (
            <PredictionPageMobile onLogout={handleLogout} />
          ) : (
            <OptimizationPageMobile onLogout={handleLogout} />
          )}
        </div>
        <BottomTabBar tab={tab} onChange={setTab} />
      </div>
    );
  }

  const tabClass = (active: boolean) =>
    `px-4 py-2 text-sm font-semibold rounded-t ${
      active ? "bg-white text-blue-700 border border-b-0 border-slate-200" : "text-slate-500 hover:text-slate-700"
    }`;

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="border-b border-slate-200 bg-white px-6 py-3">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <h1 className="text-lg font-bold text-slate-800">{t("app.title")}</h1>
          <button
            onClick={handleLogout}
            className="rounded border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            {t("app.logout")}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-6">
        <nav className="flex gap-1">
          <button className={tabClass(tab === "prediction")} onClick={() => setTab("prediction")}>
            {t("nav.prediction")}
          </button>
          <button className={tabClass(tab === "optimization")} onClick={() => setTab("optimization")}>
            {t("nav.optimization")}
          </button>
        </nav>
        <div className="rounded-b border border-slate-200 bg-slate-50 p-4">
          {tab === "prediction" ? <PredictionPage /> : <OptimizationPage />}
        </div>
      </main>
    </div>
  );
}
