import { GoogleGenAI, ThinkingLevel, Type, type Part, type Schema } from "@google/genai";
import { fallbackAnalyze } from "./fallbackAnalysis";
import {
  DISPOSAL_CATEGORIES,
  type AnalysisOutcome,
  type DisposalCategory,
  type ScanImagePayload,
  type WasteAnalysisResult,
} from "../types/waste";
import { getEffectiveKey } from "../utils/geminiKey";

export const GEMINI_MODEL = "gemini-3.5-flash-lite";
const REQUEST_TIMEOUT_MS = 30_000;
const MAX_DESCRIPTION_LENGTH = 600;

const MISSING_KEY_NOTICE =
  "Demo Fallback Mode — open AI Settings and add your free Gemini API key to switch on live vision analysis.";

// ---------------------------------------------------------------------------
// Gemini request definition
// ---------------------------------------------------------------------------

const SYSTEM_INSTRUCTION = `You are EcoLens AI, a meticulous municipal waste-sorting expert.
You receive a photo of a waste item and/or a short description. Identify the item, its materials and exactly how a household should dispose of it.

Non-negotiable rules:
1. Pick disposalCategory from EXACTLY one of: "Recycle", "Compost", "Landfill / Trash", "E-Waste / Hazardous", "Special Drop-Off".
2. Be physically accurate about contamination. Grease-soaked paper, poly-lined cups and multi-layer pouches are usually NOT recyclable. Batteries, aerosols, chemicals and electronics are NEVER curbside trash.
3. If an item is partly recyclable and partly not, choose the category for the dominant/bulkiest component and use actionSteps to explain the split.
4. actionSteps: 3 to 4 short imperative sentences (max ~20 words each) describing real preparation (empty, rinse, flatten, remove lid, tape battery terminals, etc.).
5. commonMistake: the single most damaging wrong action people take with this item.
6. upcycleIdea: one creative, realistic reuse, repair or waste-reduction tip.
7. co2SavedKg: a realistic estimate (0 to 50) of kilograms of CO2e avoided by handling this item correctly instead of landfilling it.
8. confidence: honest integer 0-100. Use below 70 when the item is ambiguous or only partially visible.
9. Never invent a brand or a facility. Never claim a material you cannot see or reasonably infer.
10. Reply with a single JSON object that matches the schema. No markdown, no commentary.`;

const WASTE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    itemName: {
      type: Type.STRING,
      description: "Concise common name of the item, max 8 words.",
    },
    materialsDetected: {
      type: Type.ARRAY,
      description: "Visible or clearly implied materials, 1-6 short labels.",
      items: { type: Type.STRING },
    },
    disposalCategory: {
      type: Type.STRING,
      description: "The single best disposal route for the dominant material.",
      format: "enum",
      enum: DISPOSAL_CATEGORIES,
    },
    confidence: {
      type: Type.NUMBER,
      description: "Integer 0-100 reflecting identification certainty.",
    },
    actionSteps: {
      type: Type.ARRAY,
      description: "3-4 short, practical preparation/disposal steps.",
      items: { type: Type.STRING },
    },
    commonMistake: {
      type: Type.STRING,
      description: "The most common harmful mistake people make with this item.",
    },
    upcycleIdea: {
      type: Type.STRING,
      description: "One creative reuse, repair or reduction idea.",
    },
    co2SavedKg: {
      type: Type.NUMBER,
      description: "Estimated kg CO2e avoided by correct disposal, 0-50.",
    },
  },
  required: [
    "itemName",
    "materialsDetected",
    "disposalCategory",
    "confidence",
    "actionSteps",
    "commonMistake",
    "upcycleIdea",
    "co2SavedKg",
  ],
  propertyOrdering: [
    "itemName",
    "materialsDetected",
    "disposalCategory",
    "confidence",
    "actionSteps",
    "commonMistake",
    "upcycleIdea",
    "co2SavedKg",
  ],
};

// ---------------------------------------------------------------------------
// Client
// ---------------------------------------------------------------------------

let cachedClient: GoogleGenAI | null = null;
let cachedKey = "";

function getClient(): GoogleGenAI | null {
  const key = getEffectiveKey();
  if (!key) return null;
  if (cachedClient && cachedKey === key) return cachedClient;
  try {
    cachedClient = new GoogleGenAI({ apiKey: key });
    cachedKey = key;
    return cachedClient;
  } catch (error) {
    console.warn("[EcoLens] Could not initialise Gemini client:", error);
    return null;
  }
}

function buildUserPrompt(description: string): string {
  const context = description ? `User context: "${description}".` : "No text description was provided.";
  return `Analyse the waste item shown in the image.
${context}
Identify the dominant material and give the safest real-world disposal route. Keep every step practical for a normal household.`;
}

function buildTextPrompt(description: string): string {
  return `Analyse this waste item for household disposal: "${description}".
If the description is ambiguous, state the most likely material and lower the confidence score. Keep every step practical for a normal household.`;
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("The model took too long to answer.")), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error: unknown) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

function describeError(error: unknown): string {
  const message = error instanceof Error ? error.message : "unknown network error";
  return message.replace(/\s+/g, " ").slice(0, 140);
}

// ---------------------------------------------------------------------------
// Response parsing + validation
// ---------------------------------------------------------------------------

function parseJsonObject(raw: string): Record<string, unknown> {
  const withoutFences = raw
    .trim()
    .replace(/^```(?:json)?/i, "")
    .replace(/```$/, "")
    .trim();
  const start = withoutFences.indexOf("{");
  const end = withoutFences.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) {
    throw new Error("Gemini returned no JSON object.");
  }
  const parsed: unknown = JSON.parse(withoutFences.slice(start, end + 1));
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Gemini returned an unexpected JSON shape.");
  }
  return parsed as Record<string, unknown>;
}

const asText = (value: unknown): string => (typeof value === "string" ? value.trim() : "");

const asTextList = (value: unknown): string[] =>
  Array.isArray(value)
    ? value.map(asText).filter((entry) => entry.length > 0)
    : [];

const isCategory = (value: unknown): value is DisposalCategory =>
  typeof value === "string" && DISPOSAL_CATEGORIES.includes(value as DisposalCategory);

/**
 * Merge a (possibly incomplete) model response with a trusted fallback.
 * The UI always receives a fully populated, correctly typed object.
 */
function normaliseResult(raw: Record<string, unknown>, fallback: WasteAnalysisResult): WasteAnalysisResult {
  const itemName = asText(raw.itemName).slice(0, 90) || fallback.itemName;
  const materials = asTextList(raw.materialsDetected).slice(0, 6);
  const steps = asTextList(raw.actionSteps).slice(0, 4);

  const confidenceNumber = Number(raw.confidence);
  const confidence = Number.isFinite(confidenceNumber)
    ? Math.min(100, Math.max(0, Math.round(confidenceNumber)))
    : fallback.confidence;

  const co2Number = Number(raw.co2SavedKg);
  const co2SavedKg = Number.isFinite(co2Number) && co2Number >= 0
    ? Math.min(500, Math.round(co2Number * 100) / 100)
    : fallback.co2SavedKg;

  return {
    itemName,
    materialsDetected: materials.length > 0 ? materials : [...fallback.materialsDetected],
    disposalCategory: isCategory(raw.disposalCategory)
      ? raw.disposalCategory
      : fallback.disposalCategory,
    confidence,
    actionSteps: steps.length >= 2 ? steps : [...fallback.actionSteps],
    commonMistake: asText(raw.commonMistake) || fallback.commonMistake,
    upcycleIdea: asText(raw.upcycleIdea) || fallback.upcycleIdea,
    co2SavedKg,
  };
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

export interface AnalyzeRequest {
  image?: ScanImagePayload;
  description?: string;
}

export async function analyzeWaste({ image, description }: AnalyzeRequest): Promise<AnalysisOutcome> {
  const cleanDescription = (description ?? "").trim().slice(0, MAX_DESCRIPTION_LENGTH);
  const fallback = fallbackAnalyze(cleanDescription);

  if (!image && cleanDescription.length < 2) {
    return {
      result: fallback,
      source: "fallback",
      notice: "Add a photo or a short description before scanning.",
    };
  }

  const client = getClient();
  if (!client) {
    // Tiny delay keeps the scanning animation legible in demo mode.
    await delay(750);
    return { result: fallback, source: "fallback", notice: MISSING_KEY_NOTICE };
  }

  const parts: Part[] = [];
  if (image) {
    parts.push({ inlineData: { mimeType: image.mimeType, data: image.base64 } });
  }
  parts.push({ text: image ? buildUserPrompt(cleanDescription) : buildTextPrompt(cleanDescription) });

  try {
    const response = await withTimeout(
      client.models.generateContent({
        model: GEMINI_MODEL,
        contents: [{ role: "user", parts }],
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          responseMimeType: "application/json",
          responseSchema: WASTE_SCHEMA,
          temperature: 0.35,
          topP: 0.9,
          maxOutputTokens: 2048,
          // Flash-Lite rejects thinkingBudget:0; LOW keeps vision scans ~1–3s.
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      }),
      REQUEST_TIMEOUT_MS,
    );

    let rawText = "";
    try {
      rawText = response.text?.trim() ?? "";
    } catch {
      rawText = "";
    }
    if (!rawText) throw new Error("Gemini returned an empty response.");

    const parsed = parseJsonObject(rawText);
    return {
      result: normaliseResult(parsed, fallback),
      source: "gemini",
      notice: null,
    };
  } catch (error) {
    console.warn("[EcoLens] Gemini analysis failed, using fallback:", error);
    return {
      result: fallback,
      source: "fallback",
      notice: `Live Gemini call failed (${describeError(error)}). Showing a demo fallback analysis.`,
    };
  }
}

// ---------------------------------------------------------------------------
// Deterministic offline fallback engine
// ---------------------------------------------------------------------------

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
