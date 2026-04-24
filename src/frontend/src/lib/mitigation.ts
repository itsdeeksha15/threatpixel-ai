/**
 * mitigation.ts — Canvas-API-based steganography mitigation engine
 *
 * All 6 techniques operate on ImageData or HTMLImageElement/Canvas.
 * Each returns a data URL of the cleaned image plus a stats object.
 */

import type { MitigationTechnique, ScanResult } from "../types";

// ─── Types ───────────────────────────────────────────────────────────────────

export interface MitigationResult {
  dataUrl: string;
  technique: MitigationTechnique;
  originalSize: number;
  newSize: number;
  pixelsModified: number;
  estimatedDataRemoved: number; // bytes
}

export interface MitigationProgress {
  percentage: number;
  label: string;
}

type ProgressCallback = (p: MitigationProgress) => void;

// ─── Utilities ────────────────────────────────────────────────────────────────

function loadImageToCanvas(imageUrl: string): Promise<{
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  img: HTMLImageElement;
}> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) return reject(new Error("Cannot get 2D context"));
      ctx.drawImage(img, 0, 0);
      resolve({ canvas, ctx, img });
    };
    img.onerror = () => reject(new Error("Failed to load image"));
    img.src = imageUrl;
  });
}

function dataUrlBytes(dataUrl: string): number {
  // Estimate: base64 string → bytes
  const base64 = dataUrl.split(",")[1] ?? "";
  return Math.floor((base64.length * 3) / 4);
}

function clamp(v: number): number {
  return Math.max(0, Math.min(255, v));
}

// ─── Technique 1: LSB Bit Cleaning ───────────────────────────────────────────

/**
 * Zero-out bits 0–1 of every R, G, B channel.
 * Removes any data hidden in the 2 least significant bits.
 */
export async function applyLSBCleaning(
  imageUrl: string,
  onProgress?: ProgressCallback,
): Promise<MitigationResult> {
  onProgress?.({ percentage: 5, label: "Loading image…" });
  const { canvas, ctx } = await loadImageToCanvas(imageUrl);
  const originalSize = dataUrlBytes(imageUrl);

  onProgress?.({ percentage: 30, label: "Reading pixel data…" });
  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imgData.data;

  onProgress?.({ percentage: 50, label: "Zeroing least significant bits…" });
  let modified = 0;
  for (let i = 0; i < data.length; i += 4) {
    const rOld = data[i];
    const gOld = data[i + 1];
    const bOld = data[i + 2];
    // Mask away bits 0 and 1 (0b11111100 = 0xFC)
    data[i] = rOld & 0xfc;
    data[i + 1] = gOld & 0xfc;
    data[i + 2] = bOld & 0xfc;
    if (data[i] !== rOld || data[i + 1] !== gOld || data[i + 2] !== bOld) {
      modified++;
    }
  }

  onProgress?.({ percentage: 80, label: "Writing cleaned image…" });
  ctx.putImageData(imgData, 0, 0);
  const dataUrl = canvas.toDataURL("image/png");
  const newSize = dataUrlBytes(dataUrl);

  onProgress?.({ percentage: 100, label: "Complete" });
  return {
    dataUrl,
    technique: "LSBCleaning",
    originalSize,
    newSize,
    pixelsModified: modified,
    estimatedDataRemoved: Math.floor((modified * 2) / 8), // 2 bits per channel
  };
}

// ─── Technique 2: Metadata Removal ───────────────────────────────────────────

/**
 * Re-draw image to a fresh canvas and export as PNG.
 * All EXIF / metadata is stripped — only raw pixel data is preserved.
 */
export async function applyMetadataRemoval(
  imageUrl: string,
  onProgress?: ProgressCallback,
): Promise<MitigationResult> {
  onProgress?.({ percentage: 10, label: "Loading image…" });
  const { canvas } = await loadImageToCanvas(imageUrl);
  const originalSize = dataUrlBytes(imageUrl);

  onProgress?.({
    percentage: 60,
    label: "Stripping metadata via canvas redraw…",
  });
  // The canvas export as PNG inherently strips all EXIF/metadata
  const dataUrl = canvas.toDataURL("image/png");
  const newSize = dataUrlBytes(dataUrl);

  onProgress?.({ percentage: 100, label: "Metadata stripped" });
  return {
    dataUrl,
    technique: "MetadataRemoval",
    originalSize,
    newSize,
    pixelsModified: 0,
    estimatedDataRemoved: Math.max(0, originalSize - newSize),
  };
}

// ─── Technique 3: Recompression ──────────────────────────────────────────────

/**
 * Export as JPEG at quality 0.85.
 * JPEG lossy compression destroys pixel-perfect LSB patterns.
 */
export async function applyRecompression(
  imageUrl: string,
  onProgress?: ProgressCallback,
): Promise<MitigationResult> {
  onProgress?.({ percentage: 10, label: "Loading image…" });
  const { canvas } = await loadImageToCanvas(imageUrl);
  const originalSize = dataUrlBytes(imageUrl);

  onProgress?.({
    percentage: 55,
    label: "Re-encoding as JPEG (quality 0.85)…",
  });
  const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
  const newSize = dataUrlBytes(dataUrl);

  // Convert JPEG back to PNG for consistent display
  onProgress?.({ percentage: 80, label: "Converting to display format…" });
  const { canvas: c2, ctx: ctx2 } = await loadImageToCanvas(dataUrl);
  const finalUrl = c2.toDataURL("image/png");
  void ctx2;

  onProgress?.({ percentage: 100, label: "Recompression complete" });
  return {
    dataUrl: finalUrl,
    technique: "Recompression",
    originalSize,
    newSize,
    pixelsModified: canvas.width * canvas.height,
    estimatedDataRemoved: Math.max(0, originalSize - newSize),
  };
}

// ─── Technique 4: Pixel Noise Injection ──────────────────────────────────────

/**
 * Add uniform random noise ±3 to every R, G, B value.
 * Breaks hidden patterns without visible quality loss.
 */
export async function applyNoiseInjection(
  imageUrl: string,
  noiseLevel = 3,
  onProgress?: ProgressCallback,
): Promise<MitigationResult> {
  onProgress?.({ percentage: 5, label: "Loading image…" });
  const { canvas, ctx } = await loadImageToCanvas(imageUrl);
  const originalSize = dataUrlBytes(imageUrl);

  onProgress?.({ percentage: 30, label: "Reading pixel data…" });
  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imgData.data;

  onProgress?.({ percentage: 50, label: `Injecting ±${noiseLevel} noise…` });
  const total = canvas.width * canvas.height;
  for (let i = 0; i < data.length; i += 4) {
    const noise = () =>
      Math.floor(Math.random() * (noiseLevel * 2 + 1)) - noiseLevel;
    data[i] = clamp(data[i] + noise());
    data[i + 1] = clamp(data[i + 1] + noise());
    data[i + 2] = clamp(data[i + 2] + noise());
    // alpha untouched
  }

  onProgress?.({ percentage: 85, label: "Writing output…" });
  ctx.putImageData(imgData, 0, 0);
  const dataUrl = canvas.toDataURL("image/png");
  const newSize = dataUrlBytes(dataUrl);

  onProgress?.({ percentage: 100, label: "Noise injection complete" });
  return {
    dataUrl,
    technique: "NoiseInjection",
    originalSize,
    newSize,
    pixelsModified: total,
    estimatedDataRemoved: Math.floor((total * 3 * noiseLevel) / 8),
  };
}

// ─── Technique 5: Image Resizing ─────────────────────────────────────────────

/**
 * Scale down to 50%, then scale back up to original dimensions.
 * The bilinear interpolation during downscale destroys pixel-level steganography.
 */
export async function applyResizing(
  imageUrl: string,
  onProgress?: ProgressCallback,
): Promise<MitigationResult> {
  onProgress?.({ percentage: 10, label: "Loading image…" });
  const { canvas, img } = await loadImageToCanvas(imageUrl);
  const originalSize = dataUrlBytes(imageUrl);
  const origW = canvas.width;
  const origH = canvas.height;

  onProgress?.({ percentage: 35, label: "Downscaling to 50%…" });
  const halfW = Math.max(1, Math.floor(origW / 2));
  const halfH = Math.max(1, Math.floor(origH / 2));

  const smallCanvas = document.createElement("canvas");
  smallCanvas.width = halfW;
  smallCanvas.height = halfH;
  const smallCtx = smallCanvas.getContext("2d")!;
  smallCtx.imageSmoothingEnabled = true;
  smallCtx.imageSmoothingQuality = "high";
  smallCtx.drawImage(img, 0, 0, halfW, halfH);

  onProgress?.({
    percentage: 65,
    label: "Upscaling back to original dimensions…",
  });
  const outCanvas = document.createElement("canvas");
  outCanvas.width = origW;
  outCanvas.height = origH;
  const outCtx = outCanvas.getContext("2d")!;
  outCtx.imageSmoothingEnabled = true;
  outCtx.imageSmoothingQuality = "high";
  outCtx.drawImage(smallCanvas, 0, 0, origW, origH);

  onProgress?.({ percentage: 90, label: "Finalizing…" });
  const dataUrl = outCanvas.toDataURL("image/png");
  const newSize = dataUrlBytes(dataUrl);

  onProgress?.({ percentage: 100, label: "Resize complete" });
  return {
    dataUrl,
    technique: "Resize",
    originalSize,
    newSize,
    pixelsModified: origW * origH,
    estimatedDataRemoved: Math.floor((origW * origH * 3) / 4),
  };
}

// ─── Technique 6: AI-Based Smart Cleaning ────────────────────────────────────

/**
 * Apply aggressive cleaning (LSB zeroing + ±10 noise) only to suspicious
 * regions identified by the heatmap. Clean regions are preserved exactly.
 *
 * Suspicious region detection: parse heatmapDataUrl into an overlay canvas,
 * find pixels with high red/orange intensity (heatmap hot zones).
 */
export async function applySmartCleaning(
  imageUrl: string,
  scanResult: ScanResult,
  onProgress?: ProgressCallback,
): Promise<MitigationResult> {
  onProgress?.({ percentage: 5, label: "Loading image and heatmap…" });
  const { canvas, ctx } = await loadImageToCanvas(imageUrl);
  const originalSize = dataUrlBytes(imageUrl);
  const W = canvas.width;
  const H = canvas.height;

  // Load heatmap if available
  let heatmapData: Uint8ClampedArray | null = null;
  if (scanResult.heatmapDataUrl) {
    try {
      const { canvas: hc, ctx: hctx } = await loadImageToCanvas(
        scanResult.heatmapDataUrl,
      );
      // Scale heatmap to image dimensions
      const scaledCanvas = document.createElement("canvas");
      scaledCanvas.width = W;
      scaledCanvas.height = H;
      const scaledCtx = scaledCanvas.getContext("2d")!;
      scaledCtx.drawImage(hc, 0, 0, W, H);
      heatmapData = scaledCtx.getImageData(0, 0, W, H).data;
      void hctx;
    } catch {
      // Proceed without heatmap — treat all pixels as suspicious
    }
  }

  onProgress?.({ percentage: 35, label: "Reading pixel data…" });
  const imgData = ctx.getImageData(0, 0, W, H);
  const data = imgData.data;

  onProgress?.({
    percentage: 55,
    label: "Applying targeted cleaning to suspicious regions…",
  });
  let modified = 0;
  const noiseLevel = 10;

  for (let i = 0; i < data.length; i += 4) {
    // Determine if this pixel is in a suspicious zone
    let isSuspicious = true;
    if (heatmapData) {
      // Heatmap hot = high red channel, low blue — heatmap-gradient red/orange
      const hr = heatmapData[i];
      const _hg = heatmapData[i + 1];
      const hb = heatmapData[i + 2];
      const ha = heatmapData[i + 3];
      // Hot zone: high red relative to blue, with meaningful alpha
      isSuspicious = ha > 20 && hr > 80 && hr > hb * 1.4;
    }

    if (isSuspicious) {
      // Aggressive: zero LSBs (mask 0xF8 = top 5 bits) + noise
      const noise = () =>
        Math.floor(Math.random() * (noiseLevel * 2 + 1)) - noiseLevel;
      data[i] = clamp((data[i] & 0xf8) + noise());
      data[i + 1] = clamp((data[i + 1] & 0xf8) + noise());
      data[i + 2] = clamp((data[i + 2] & 0xf8) + noise());
      modified++;
    }
  }

  onProgress?.({ percentage: 88, label: "Writing secured image…" });
  ctx.putImageData(imgData, 0, 0);
  const dataUrl = canvas.toDataURL("image/png");
  const newSize = dataUrlBytes(dataUrl);

  onProgress?.({ percentage: 100, label: "Smart cleaning complete" });
  return {
    dataUrl,
    technique: "AISmartCleaning",
    originalSize,
    newSize,
    pixelsModified: modified,
    estimatedDataRemoved: Math.floor((modified * 5) / 8),
  };
}

// ─── Dispatcher ───────────────────────────────────────────────────────────────

export async function runMitigation(
  technique: MitigationTechnique,
  imageUrl: string,
  scanResult: ScanResult,
  onProgress?: ProgressCallback,
): Promise<MitigationResult> {
  switch (technique) {
    case "LSBCleaning":
      return applyLSBCleaning(imageUrl, onProgress);
    case "MetadataRemoval":
      return applyMetadataRemoval(imageUrl, onProgress);
    case "Recompression":
      return applyRecompression(imageUrl, onProgress);
    case "NoiseInjection":
      return applyNoiseInjection(imageUrl, 3, onProgress);
    case "Resize":
      return applyResizing(imageUrl, onProgress);
    case "AISmartCleaning":
      return applySmartCleaning(imageUrl, scanResult, onProgress);
    default:
      throw new Error(`Unknown technique: ${String(technique)}`);
  }
}

// ─── Format Helpers ───────────────────────────────────────────────────────────

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
