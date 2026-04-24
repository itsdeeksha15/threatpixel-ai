/**
 * analysisEngine.ts
 * Adapter layer — exposes named async functions for each technique
 * so ScanPage.tsx can call them individually with progress reporting.
 * All heavy lifting is in steganography.ts.
 */

import type { DetectionResult } from "@/types/index";
import {
  detectDCT,
  detectFileAppending,
  detectLSB,
  detectMetadata,
  detectPalette,
  detectSpreadSpectrum,
} from "./steganography";

// ─── SHA-256 hash of ImageData pixels ────────────────────────────────────────

export async function computeImageHash(imageData: ImageData): Promise<string> {
  const buffer = imageData.data.buffer;
  const hashBuffer = await crypto.subtle.digest("SHA-256", buffer);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

// ─── Per-technique async wrappers ─────────────────────────────────────────────

export async function runLSBAnalysis(
  imageData: ImageData,
): Promise<DetectionResult> {
  // Yield to the event loop so UI can update before heavy computation
  await yieldToUI();
  return detectLSB(imageData);
}

export async function runDCTAnalysis(
  imageData: ImageData,
): Promise<DetectionResult> {
  await yieldToUI();
  return detectDCT(imageData);
}

export async function runMetadataAnalysis(
  file: File | undefined,
  fallbackUrl: string,
): Promise<DetectionResult> {
  await yieldToUI();
  if (file) {
    const buffer = await file.arrayBuffer();
    return detectMetadata(buffer, file.name);
  }
  // Fallback: fetch data URL as array buffer
  try {
    const res = await fetch(fallbackUrl);
    const buffer = await res.arrayBuffer();
    return detectMetadata(buffer, "sample-image.png");
  } catch {
    return {
      technique: "Metadata",
      confidence: 0,
      anomalyScore: 0,
      details: "Could not read file buffer for metadata analysis.",
      suspiciousRegions: [],
    };
  }
}

export async function runPaletteAnalysis(
  imageData: ImageData,
): Promise<DetectionResult> {
  await yieldToUI();
  return detectPalette(imageData);
}

export async function runSpreadSpectrumAnalysis(
  imageData: ImageData,
): Promise<DetectionResult> {
  await yieldToUI();
  return detectSpreadSpectrum(imageData);
}

export async function runFileAppendingAnalysis(
  file: File | undefined,
): Promise<DetectionResult> {
  await yieldToUI();
  if (file) {
    const buffer = await file.arrayBuffer();
    return detectFileAppending(buffer, file.name);
  }
  return {
    technique: "FileAppending",
    confidence: 0,
    anomalyScore: 0,
    details: "No file buffer available for file-appending analysis.",
    suspiciousRegions: [],
  };
}

// ─── Helper ───────────────────────────────────────────────────────────────────

function yieldToUI(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}
