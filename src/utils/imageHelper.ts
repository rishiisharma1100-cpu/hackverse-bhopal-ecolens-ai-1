/**
 * Image helpers.
 *
 * Phone cameras produce 4–12 MB JPEGs. Sending those to Gemini is slow and
 * can blow past request limits, so every upload is decoded, downscaled to a
 * max edge of 1024 px and re-encoded as JPEG before base64 conversion.
 * Every DOM step is guarded — a failed compression never crashes the app.
 */

export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

const MAX_INPUT_BYTES = 20 * 1024 * 1024;
const MAX_EDGE = 1024;
const JPEG_QUALITY = 0.82;

export interface CompressedImage {
  /** Ready-to-render jpeg data URL. */
  dataUrl: string;
  /** Raw base64 without the `data:image/...;base64,` prefix. */
  base64: string;
  mimeType: string;
  width: number;
  height: number;
  approxKb: number;
  fileName: string;
}

export function validateImageFile(file: File | null | undefined): string | null {
  if (!file) return "No file was selected.";
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type as (typeof ACCEPTED_IMAGE_TYPES)[number])) {
    return "Unsupported file type. Please use a JPG, PNG or WebP image.";
  }
  if (file.size === 0) return "That file looks empty. Try another photo.";
  if (file.size > MAX_INPUT_BYTES) return "That photo is larger than 20 MB. Please pick a smaller one.";
  return null;
}

export function splitDataUrl(dataUrl: string): { mimeType: string; base64: string } {
  const comma = dataUrl.indexOf(",");
  if (comma === -1) throw new Error("Malformed data URL");
  const header = dataUrl.slice(0, comma);
  const base64 = dataUrl.slice(comma + 1);
  const match = /data:([^;]+);base64/.exec(header);
  return { mimeType: match?.[1] ?? "image/jpeg", base64 };
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.decoding = "async";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("The image could not be decoded."));
    image.src = src;
  });
}

function fitWithin(width: number, height: number, maxEdge: number) {
  if (width <= 0 || height <= 0) {
    throw new Error("The image has invalid dimensions.");
  }
  const scale = Math.min(1, maxEdge / Math.max(width, height));
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

function canvasToJpegDataUrl(source: CanvasImageSource, width: number, height: number, quality: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not available in this browser.");
  // White base keeps transparent PNGs from turning black in JPEG.
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(source, 0, 0, width, height);
  return canvas.toDataURL("image/jpeg", quality);
}

/** Compress an uploaded file into a small base64 JPEG payload. */
export async function compressImageFile(file: File): Promise<CompressedImage> {
  const validationError = validateImageFile(file);
  if (validationError) throw new Error(validationError);

  const objectUrl = URL.createObjectURL(file);
  try {
    const image = await loadImageElement(objectUrl);
    const size = fitWithin(image.naturalWidth, image.naturalHeight, MAX_EDGE);
    const dataUrl = canvasToJpegDataUrl(image, size.width, size.height, JPEG_QUALITY);
    const { mimeType, base64 } = splitDataUrl(dataUrl);
    return {
      dataUrl,
      base64,
      mimeType,
      width: size.width,
      height: size.height,
      approxKb: Math.max(1, Math.round((base64.length * 3) / 4 / 1024)),
      fileName: file.name || "photo.jpg",
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/**
 * Shrink an existing data URL for use as a history thumbnail.
 * Returns null instead of throwing when the browser can't decode the image.
 */
export async function downscaleDataUrl(
  dataUrl: string,
  maxEdge = 220,
  quality = 0.7,
): Promise<string | null> {
  try {
    const image = await loadImageElement(dataUrl);
    const size = fitWithin(image.naturalWidth, image.naturalHeight, maxEdge);
    return canvasToJpegDataUrl(image, size.width, size.height, quality);
  } catch {
    return null;
  }
}
