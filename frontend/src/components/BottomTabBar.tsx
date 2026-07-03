// Created: 2026-07-03 12:24:06
// Design Ref: mobile-web-app design doc #5.4 (bottom fixed tab bar, mobile only)
import { t } from "../i18n";

type Tab = "prediction" | "optimization";

interface Props {
  tab: Tab;
  onChange: (tab: Tab) => void;
}

export default function BottomTabBar({ tab, onChange }: Props) {
  const items: { value: Tab; labelKey: string }[] = [
    { value: "prediction", labelKey: "nav.prediction" },
    { value: "optimization", labelKey: "nav.optimization" },
  ];

  return (
    <nav className="sticky bottom-0 z-10 flex border-t border-slate-200 bg-white">
      {items.map((item) => {
        const active = tab === item.value;
        return (
          <button
            key={item.value}
            onClick={() => onChange(item.value)}
            className={`flex-1 py-3 text-center text-[11px] font-semibold ${
              active ? "text-blue-600" : "text-slate-400"
            }`}
          >
            {t(item.labelKey)}
          </button>
        );
      })}
    </nav>
  );
}
