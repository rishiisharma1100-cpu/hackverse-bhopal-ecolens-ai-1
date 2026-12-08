import { DISPOSAL_CATEGORIES, type DisposalCategory, type ScanHistoryItem } from "../types/waste";

/**
 * localStorage is treated as untrusted input: anything can be in there after
 * an upgrade, a crash mid-write, or a user poking around in devtools.
 * Every read validates the shape and silently drops broken entries.
 */
const STORAGE_KEY = "ecolens.scanHistory.v1";
const MAX_ITEMS = 12;

function isCategory(value: unknown): value is DisposalCategory {
  return typeof value === "string" && DISPOSAL_CATEGORIES.includes(value as DisposalCategory);
}

function isValidItem(value: unknown): value is ScanHistoryItem {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<ScanHistoryItem>;
  if (typeof item.id !== "string" || !item.id) return false;
  if (typeof item.createdAt !== "number" || !Number.isFinite(item.createdAt)) return false;
  if (item.mode !== "image" && item.mode !== "text" && item.mode !== "sample") return false;
  if (item.source !== "gemini" && item.source !== "fallback") return false;
  if (item.thumbnail !== null && typeof item.thumbnail !== "string") return false;
  const result = item.result;
  if (!result || typeof result !== "object") return false;
  return (
    typeof result.itemName === "string" &&
    Array.isArray(result.materialsDetected) &&
    Array.isArray(result.actionSteps) &&
    isCategory(result.disposalCategory) &&
    typeof result.confidence === "number" &&
    typeof result.commonMistake === "string" &&
    typeof result.upcycleIdea === "string" &&
    typeof result.co2SavedKg === "number"
  );
}

export function loadHistory(): ScanHistoryItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidItem).slice(0, MAX_ITEMS);
  } catch {
    return [];
  }
}

export function saveHistory(items: ScanHistoryItem[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, MAX_ITEMS)));
  } catch {
    // Quota exceeded or storage disabled (private mode) — history is optional.
  }
}

export function clearHistory(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage failures.
  }
}

export function createHistoryId(): string {
  try {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
  } catch {
    // Fall through to timestamp-based id.
  }
  return `scan-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
