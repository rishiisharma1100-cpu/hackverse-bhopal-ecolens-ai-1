/**
 * Shared types for EcoLens AI.
 *
 * The disposal category union is the single source of truth used by the UI,
 * the Gemini response schema and the offline fallback analyzer.
 */

export type DisposalCategory =
  | "Recycle"
  | "Compost"
  | "Landfill / Trash"
  | "E-Waste / Hazardous"
  | "Special Drop-Off";

export const DISPOSAL_CATEGORIES: DisposalCategory[] = [
  "Recycle",
  "Compost",
  "Landfill / Trash",
  "E-Waste / Hazardous",
  "Special Drop-Off",
];

/** Exact shape of every successful analysis, from Gemini or the fallback engine. */
export interface WasteAnalysisResult {
  itemName: string;
  materialsDetected: string[];
  disposalCategory: DisposalCategory;
  /** 0 - 100 */
  confidence: number;
  actionSteps: string[];
  commonMistake: string;
  upcycleIdea: string;
  co2SavedKg: number;
}

export type AnalysisSource = "gemini" | "fallback";

export interface AnalysisOutcome {
  result: WasteAnalysisResult;
  source: AnalysisSource;
  /** Non-blocking banner text, e.g. when fallback mode kicks in. */
  notice: string | null;
}

export type ScanMode = "image" | "text" | "sample";

export interface ScanHistoryItem {
  id: string;
  createdAt: number;
  mode: ScanMode;
  source: AnalysisSource;
  /** Small compressed preview (or preset SVG) kept in localStorage. */
  thumbnail: string | null;
  result: WasteAnalysisResult;
}

export interface SamplePreset {
  id: string;
  /** Short chip label. */
  label: string;
  /** One-line hint shown next to the label. */
  tagline: string;
  /** Prompt sent to Gemini in live mode. */
  prompt: string;
  /** Inline SVG data-URL thumbnail so presets work fully offline. */
  thumbnail: string;
  /** Deterministic result used when no API key is configured. */
  fallback: WasteAnalysisResult;
}

export interface ScanImagePayload {
  mimeType: string;
  /** Raw base64 (no `data:` prefix). */
  base64: string;
}
