// Created: 2026-07-02 15:59:11
// Design Ref: docs/02-design/features/bulyungdaeeung.design.md #5.4 (error banner pattern, S-001~S-003)
import { t } from "../i18n";

export default function ErrorBanner({ messageKey }: { messageKey: string | null }) {
  if (!messageKey) return null;
  return (
    <div className="mb-4 rounded border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
      {t(messageKey)}
    </div>
  );
}
