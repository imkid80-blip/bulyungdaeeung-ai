// Created: 2026-07-02 15:51:54
// Simple i18n lookup. Falls back to the key itself so missing entries stay debuggable.
import { ko } from "./ko";

export function t(key: string | undefined | null): string {
  if (!key) return "";
  return ko[key] ?? key;
}

/** Translate a backend category value (e.g. "70plus" -> Korean label). */
export function tv(value: string | number | undefined | null): string {
  if (value === undefined || value === null) return "";
  return ko[`value.${value}`] ?? String(value);
}

/** Translate a feature column name (e.g. "age_group"). */
export function tf(feature: string): string {
  return ko[`feature.${feature}`] ?? feature;
}
