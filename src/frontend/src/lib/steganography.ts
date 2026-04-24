/**
 * ThreatPixel AI — Steganography Detection Engine
 * All 6 techniques implemented fully using Canvas API + raw ArrayBuffer analysis.
 */

import type {
  AnalysisProgress,
  DetectionResult,
  DetectionTechnique,
  RiskLevel,
} from "@/types/index";

// ─── Extended ScanResult with visualization ──────────────────────────────────

export interface FullScanResult {
  riskLevel: RiskLevel;
  overallConfidence: number;
  detections: DetectionResult[];
  heatmapDataUrl: string;
  lsbLayerDataUrl: string;
  extractedText: string | null;
}

// ─── Internal helpers ─────────────────────────────────────────────────────────

/** Shannon entropy of a byte-frequency map (values 0-255). */
export function shannonEntropy(freq: Float64Array): number {
  let H = 0;
  const total = freq.reduce((a, b) => a + b, 0);
  if (total === 0) return 0;
  for (let i = 0; i < 256; i++) {
    if (freq[i] === 0) continue;
    const p = freq[i] / total;
    H -= p * Math.log2(p);
  }
  return H; // max 8 bits
}

/** Chi-square statistic comparing observed vs expected uniform distribution. */
function chiSquare(observed: Float64Array): number {
  const n = observed.reduce((a, b) => a + b, 0);
  const expected = n / 256;
  if (expected === 0) return 0;
  let chi = 0;
  for (let i = 0; i < 256; i++) {
    const diff = observed[i] - expected;
    chi += (diff * diff) / expected;
  }
  return chi;
}

/** Load an image File into an HTMLCanvasElement; returns ctx + ImageData. */
async function loadImageToCanvas(file: File): Promise<{
  ctx: CanvasRenderingContext2D;
  imageData: ImageData;
  width: number;
  height: number;
}> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, img.width, img.height);
      URL.revokeObjectURL(url);
      resolve({ ctx, imageData, width: img.width, height: img.height });
    };
    img.onerror = reject;
    img.src = url;
  });
}

/** Clamp a value to [0, 255]. */
function clamp(v: number): number {
  return Math.max(0, Math.min(255, Math.round(v)));
}

// ─── Technique 1: LSB Detection ──────────────────────────────────────────────

export function detectLSB(
  imageData: ImageData,
): DetectionResult & { extractedBits: number[] } {
  const { data, width, height } = imageData;
  const BLOCK = 8;
  const cols = Math.ceil(width / BLOCK);
  const rows = Math.ceil(height / BLOCK);

  // Chi-square test on LSB of R+G+B combined
  const lsbFreq = new Float64Array(256);
  const extractedBits: number[] = [];
  const suspiciousRegions: [number, number, number, number][] = [];

  // Per-block anomaly scores to build heatmap
  const blockScores: number[] = new Array(cols * rows).fill(0);

  for (let by = 0; by < rows; by++) {
    for (let bx = 0; bx < cols; bx++) {
      const blockLsbFreq = new Float64Array(2); // 0 or 1
      let _blockPixels = 0;

      for (let dy = 0; dy < BLOCK && by * BLOCK + dy < height; dy++) {
        for (let dx = 0; dx < BLOCK && bx * BLOCK + dx < width; dx++) {
          const px = (by * BLOCK + dy) * width + (bx * BLOCK + dx);
          const r = data[px * 4];
          const g = data[px * 4 + 1];
          const b = data[px * 4 + 2];

          const rLsb = r & 1;
          const gLsb = g & 1;
          const bLsb = b & 1;

          extractedBits.push(rLsb, gLsb, bLsb);
          blockLsbFreq[rLsb]++;
          blockLsbFreq[gLsb]++;
          blockLsbFreq[bLsb]++;
          _blockPixels++;

          // Global frequency for overall chi-square (use combined byte index trick)
          lsbFreq[r & 0xfe]++;
          lsbFreq[(r & 0xfe) | 1]++;
        }
      }

      // Block chi-square: expected 50/50 split for random LSBs
      const total = blockLsbFreq[0] + blockLsbFreq[1];
      const expected = total / 2;
      let blockChi = 0;
      if (expected > 0) {
        blockChi =
          ((blockLsbFreq[0] - expected) ** 2 +
            (blockLsbFreq[1] - expected) ** 2) /
          expected;
      }

      // Normalize: chi > 10 is suspicious (very non-uniform)
      const score = Math.min(1, blockChi / 50);
      blockScores[by * cols + bx] = score;

      if (score > 0.4) {
        suspiciousRegions.push([bx * BLOCK, by * BLOCK, BLOCK, BLOCK]);
      }
    }
  }

  // Overall entropy of LSB plane
  const lsbPlane = new Float64Array(256);
  for (let i = 0; i < data.length; i += 4) {
    lsbPlane[data[i] & 1]++;
    lsbPlane[data[i + 1] & (1 + 2)]++;
    lsbPlane[data[i + 2] & (1 + 4)]++;
  }
  const overallChi = chiSquare(lsbFreq);
  // High chi-square = very uniform = likely LSB stego; natural images have non-uniform LSBs
  // chi > 500 per 256 bins is very high; for stego it approaches 0 (perfect 50/50)
  // Actually: LSB stego makes distribution MORE uniform → chi is LOW
  // We detect by: natural images have chi > threshold; stego has low chi
  const anomalyScore = Math.min(1, Math.max(0, 1 - overallChi / 2000));

  // Try to decode embedded text from LSB bits
  let extractedText: string | null = null;
  if (anomalyScore > 0.3 && extractedBits.length >= 64) {
    try {
      let text = "";
      for (let i = 0; i + 7 < extractedBits.length; i += 8) {
        let byte = 0;
        for (let b = 0; b < 8; b++) byte |= extractedBits[i + b] << (7 - b);
        if (byte === 0) break;
        if (byte >= 32 && byte < 127) text += String.fromCharCode(byte);
        else if (byte > 127) text += `\\x${byte.toString(16).padStart(2, "0")}`;
        if (text.length > 512) break;
      }
      if (text.length > 4 && /[a-zA-Z]{3,}/.test(text)) extractedText = text;
    } catch {
      // ignore decode errors
    }
  }

  const suspiciousFraction = suspiciousRegions.length / (cols * rows);
  const confidence = Math.round(anomalyScore * 100);

  return {
    technique: "LSB" as DetectionTechnique,
    confidence,
    anomalyScore,
    details: `LSB chi-square: ${overallChi.toFixed(1)} — ${suspiciousRegions.length} suspicious 8×8 blocks (${(suspiciousFraction * 100).toFixed(1)}% of image). ${extractedText ? `Decoded text preview: "${extractedText.slice(0, 80)}..."` : "No readable text decoded from LSB plane."}`,
    suspiciousRegions,
    extractedBits,
  } as DetectionResult & { extractedBits: number[] };
}

// ─── Technique 2: DCT Detection ──────────────────────────────────────────────

/** Simplified 2D DCT approximation via pixel variance across frequency sub-bands. */
function dctApprox(block: number[]): number[] {
  // 8×8 block → 64 values; use simplified cosine projection
  const N = 8;
  const coeffs: number[] = [];
  for (let u = 0; u < N; u++) {
    for (let v = 0; v < N; v++) {
      let sum = 0;
      for (let x = 0; x < N; x++) {
        for (let y = 0; y < N; y++) {
          sum +=
            block[x * N + y] *
            Math.cos(((2 * x + 1) * u * Math.PI) / 16) *
            Math.cos(((2 * y + 1) * v * Math.PI) / 16);
        }
      }
      const cu = u === 0 ? 1 / Math.sqrt(2) : 1;
      const cv = v === 0 ? 1 / Math.sqrt(2) : 1;
      coeffs.push((cu * cv * sum) / 4);
    }
  }
  return coeffs;
}

export function detectDCT(imageData: ImageData): DetectionResult {
  const { data, width, height } = imageData;
  const BLOCK = 8;
  const cols = Math.floor(width / BLOCK);
  const rows = Math.floor(height / BLOCK);

  const suspiciousRegions: [number, number, number, number][] = [];
  let totalAnomalyScore = 0;
  let blockCount = 0;

  // We use grayscale luminance for DCT
  for (let by = 0; by < rows; by++) {
    for (let bx = 0; bx < cols; bx++) {
      const block: number[] = [];
      for (let dy = 0; dy < BLOCK; dy++) {
        for (let dx = 0; dx < BLOCK; dx++) {
          const px = ((by * BLOCK + dy) * width + (bx * BLOCK + dx)) * 4;
          // ITU-R BT.601 luminance
          const luma =
            0.299 * data[px] + 0.587 * data[px + 1] + 0.114 * data[px + 2];
          block.push(luma - 128); // center
        }
      }

      const coeffs = dctApprox(block);

      // DC coefficient (index 0) — should be large
      const dc = Math.abs(coeffs[0]);
      // High-frequency AC coefficients (indices 28-63) should be small in natural images
      let highFreqEnergy = 0;
      let lowFreqEnergy = 0;
      for (let i = 1; i < 64; i++) {
        const u = Math.floor(i / 8);
        const v = i % 8;
        const freq = u + v;
        if (freq <= 4) lowFreqEnergy += coeffs[i] ** 2;
        else highFreqEnergy += coeffs[i] ** 2;
      }

      // Stego in DCT typically injects energy into mid-to-high frequency zones
      const ratio =
        lowFreqEnergy > 0 ? highFreqEnergy / (lowFreqEnergy + dc * dc + 1) : 0;
      // Natural images: ratio < 0.3; stego: ratio elevated
      const blockScore = Math.min(1, ratio / 0.8);
      totalAnomalyScore += blockScore;
      blockCount++;

      if (blockScore > 0.5) {
        suspiciousRegions.push([bx * BLOCK, by * BLOCK, BLOCK, BLOCK]);
      }
    }
  }

  const anomalyScore = blockCount > 0 ? totalAnomalyScore / blockCount : 0;
  const confidence = Math.round(Math.min(100, anomalyScore * 120));

  return {
    technique: "DCT" as DetectionTechnique,
    confidence,
    anomalyScore,
    details: `DCT analysis across ${blockCount} 8×8 blocks. ${suspiciousRegions.length} blocks show abnormal high-frequency energy distribution (expected in JPEG steganography). High-freq/low-freq energy ratio: ${(anomalyScore * 0.8).toFixed(3)}.`,
    suspiciousRegions,
  };
}

// ─── Technique 3: Metadata Detection ─────────────────────────────────────────

interface MetadataField {
  key: string;
  value: string;
  suspicious: boolean;
}

export function detectMetadata(
  buffer: ArrayBuffer,
  filename: string,
): DetectionResult & { metadataFields: MetadataField[] } {
  const bytes = new Uint8Array(buffer);
  const fields: MetadataField[] = [];
  const suspiciousRegions: [number, number, number, number][] = [];

  const isJPEG = bytes[0] === 0xff && bytes[1] === 0xd8;
  const isPNG =
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47;

  const SUSPICIOUS_KEYWORDS = [
    "password",
    "secret",
    "hidden",
    "steganography",
    "stego",
    "payload",
    "malware",
    "exploit",
    "cmd",
    "exec",
    "eval",
    "base64",
    "encode",
    "decode",
  ];

  function isSuspiciousValue(val: string): boolean {
    const lower = val.toLowerCase();
    if (SUSPICIOUS_KEYWORDS.some((kw) => lower.includes(kw))) return true;
    // Unusually long values suggest hidden data
    if (val.length > 200) return true;
    // Base64-like pattern
    if (/^[A-Za-z0-9+/]{40,}={0,2}$/.test(val.trim())) return true;
    // GPS coords in odd context
    if (/\d{2,3}°\d{2}'\d{2}/.test(val)) return true;
    return false;
  }

  function readAscii(start: number, len: number): string {
    let s = "";
    for (let i = start; i < start + len && i < bytes.length; i++) {
      const c = bytes[i];
      if (c >= 32 && c < 127) s += String.fromCharCode(c);
      else s += ".";
    }
    return s;
  }

  function readUint16BE(pos: number): number {
    return (bytes[pos] << 8) | bytes[pos + 1];
  }

  function readUint32BE(pos: number): number {
    return (
      ((bytes[pos] << 24) |
        (bytes[pos + 1] << 16) |
        (bytes[pos + 2] << 8) |
        bytes[pos + 3]) >>>
      0
    );
  }

  if (isJPEG) {
    let i = 2;
    while (i < bytes.length - 1) {
      if (bytes[i] !== 0xff) {
        i++;
        continue;
      }
      const marker = bytes[i + 1];
      if (marker === 0x00 || marker === 0xff) {
        i++;
        continue;
      }
      if (marker === 0xd9 || marker === 0xda) break; // EOI / SOS

      const segLen = readUint16BE(i + 2);
      if (segLen < 2) {
        i += 2;
        continue;
      }

      // APP1 = EXIF/XMP
      if (marker === 0xe1) {
        const hdr = readAscii(i + 4, 6);
        if (hdr.startsWith("Exif")) {
          fields.push({
            key: "EXIF Block",
            value: `${segLen - 2} bytes of EXIF data`,
            suspicious: segLen > 4000,
          });
          // Try to read some EXIF ASCII tags (simplified)
          const exifStart = i + 10;
          const commentSearch = readAscii(
            exifStart,
            Math.min(200, segLen - 10),
          );
          if (commentSearch.includes("ASCII")) {
            const textVal = commentSearch.replace(/[^\x20-\x7E]/g, "");
            if (textVal.length > 8)
              fields.push({
                key: "EXIF/ASCII Content",
                value: textVal.slice(0, 120),
                suspicious: isSuspiciousValue(textVal),
              });
          }
        } else if (hdr.startsWith("http:") || hdr.startsWith("<?x")) {
          const xmpContent = readAscii(i + 4, Math.min(500, segLen - 2));
          fields.push({
            key: "XMP Metadata",
            value: xmpContent.slice(0, 200),
            suspicious: isSuspiciousValue(xmpContent),
          });
        }
      }

      // APP0 = JFIF
      if (marker === 0xe0) {
        fields.push({
          key: "JFIF Header",
          value: `version ${bytes[i + 7]}.${bytes[i + 8].toString().padStart(2, "0")}`,
          suspicious: false,
        });
      }

      // COM = Comment
      if (marker === 0xfe) {
        const comment = readAscii(i + 4, segLen - 2);
        fields.push({
          key: "JPEG Comment",
          value: comment,
          suspicious: isSuspiciousValue(comment),
        });
      }

      i += 2 + segLen;
    }
  }

  if (isPNG) {
    let i = 8; // skip PNG signature
    while (i < bytes.length - 12) {
      const chunkLen = readUint32BE(i);
      const chunkType = readAscii(i + 4, 4);

      if (
        chunkType === "tEXt" ||
        chunkType === "iTXt" ||
        chunkType === "zTXt"
      ) {
        const chunkData = readAscii(i + 8, Math.min(chunkLen, 500));
        const nullIdx = chunkData.indexOf("\x00");
        const key =
          nullIdx >= 0 ? chunkData.slice(0, nullIdx) : chunkData.slice(0, 32);
        const value = nullIdx >= 0 ? chunkData.slice(nullIdx + 1, 400) : "";
        fields.push({
          key: `PNG ${chunkType} [${key}]`,
          value: value.replace(/[^\x20-\x7E]/g, "·"),
          suspicious: isSuspiciousValue(value) || isSuspiciousValue(key),
        });
      }

      if (
        chunkType === "cHRM" ||
        chunkType === "sRGB" ||
        chunkType === "gAMA"
      ) {
        fields.push({
          key: `PNG ${chunkType}`,
          value: `${chunkLen} bytes`,
          suspicious: false,
        });
      }

      if (chunkType === "IEND") break;
      if (chunkLen > 100_000_000) break; // malformed
      i += 12 + chunkLen;
    }
  }

  // Add filename info
  fields.push({
    key: "Filename",
    value: filename,
    suspicious: /\.(jpg|png)\.(exe|php|sh|bat|js)$/i.test(filename),
  });
  fields.push({
    key: "File size",
    value: `${buffer.byteLength.toLocaleString()} bytes`,
    suspicious: false,
  });

  const suspiciousCount = fields.filter((f) => f.suspicious).length;
  const anomalyScore = Math.min(
    1,
    suspiciousCount / 3 + (fields.length > 8 ? 0.2 : 0),
  );
  const confidence = Math.round(anomalyScore * 100);

  return {
    technique: "Metadata" as DetectionTechnique,
    confidence,
    anomalyScore,
    details: `Found ${fields.length} metadata fields. ${suspiciousCount} flagged as suspicious. ${isJPEG ? "JPEG/EXIF format." : isPNG ? "PNG/chunk format." : "Unknown format."} Hidden data in metadata is a common covert channel.`,
    suspiciousRegions,
    metadataFields: fields,
  } as DetectionResult & { metadataFields: MetadataField[] };
}

// ─── Technique 4: Palette-based Detection ────────────────────────────────────

export function detectPalette(imageData: ImageData): DetectionResult {
  const { data, width, height } = imageData;
  const colorMap = new Map<number, number>();
  const suspiciousRegions: [number, number, number, number][] = [];

  for (let i = 0; i < data.length; i += 4) {
    // Encode RGB as 24-bit key (ignore alpha)
    const key = (data[i] << 16) | (data[i + 1] << 8) | data[i + 2];
    colorMap.set(key, (colorMap.get(key) ?? 0) + 1);
  }

  const totalPixels = data.length / 4;
  const uniqueColors = colorMap.size;

  // Colors appearing only once or very rarely are steganography artifacts
  let rareColorCount = 0;
  let rarePixels = 0;
  for (const [, count] of colorMap) {
    if (count <= 2) {
      rareColorCount++;
      rarePixels += count;
    }
  }

  const rareFraction = rarePixels / totalPixels;
  const uniqueDensity = uniqueColors / totalPixels;

  // Natural photographic images: high unique colors, but very few truly-rare (1-pixel) colors
  // Palette stego: introduces artificial unique colors → unnaturally high rareFraction
  // Very low unique colors = GIF/indexed mode = suspicious palette manipulation
  let anomalyScore = 0;

  if (uniqueColors < 256 && totalPixels > 1000) {
    // Indexed palette — check for suspicious color ordering
    anomalyScore += 0.4;
  }

  // High fraction of single-pixel colors
  anomalyScore += Math.min(0.6, rareFraction * 3);

  // Unusually low unique colors for a photo
  if (uniqueDensity < 0.001 && uniqueColors > 50) {
    anomalyScore += 0.2;
  }

  anomalyScore = Math.min(1, anomalyScore);

  // Mark suspicious blocks (simplified: if rare-color density is high in a block)
  const BLOCK = 32;
  const cols = Math.ceil(width / BLOCK);
  const rows = Math.ceil(height / BLOCK);

  for (let by = 0; by < rows; by++) {
    for (let bx = 0; bx < cols; bx++) {
      let blockRare = 0;
      let blockTotal = 0;
      for (let dy = 0; dy < BLOCK && by * BLOCK + dy < height; dy++) {
        for (let dx = 0; dx < BLOCK && bx * BLOCK + dx < width; dx++) {
          const px = ((by * BLOCK + dy) * width + (bx * BLOCK + dx)) * 4;
          const key = (data[px] << 16) | (data[px + 1] << 8) | data[px + 2];
          const cnt = colorMap.get(key) ?? 0;
          if (cnt <= 2) blockRare++;
          blockTotal++;
        }
      }
      if (blockTotal > 0 && blockRare / blockTotal > 0.3) {
        suspiciousRegions.push([bx * BLOCK, by * BLOCK, BLOCK, BLOCK]);
      }
    }
  }

  const confidence = Math.round(anomalyScore * 100);

  return {
    technique: "PaletteBased" as DetectionTechnique,
    confidence,
    anomalyScore,
    details: `Unique colors: ${uniqueColors.toLocaleString()} of ${totalPixels.toLocaleString()} pixels. Single-occurrence colors: ${rareColorCount.toLocaleString()} (${(rareFraction * 100).toFixed(2)}% of pixels). ${rareColorCount > 1000 ? "High rare-color count suggests palette manipulation." : "Palette distribution appears normal."}`,
    suspiciousRegions,
  };
}

// ─── Technique 5: Spread Spectrum Detection ───────────────────────────────────

export function detectSpreadSpectrum(imageData: ImageData): DetectionResult {
  const { data, width, height } = imageData;
  const suspiciousRegions: [number, number, number, number][] = [];

  // Extract luminance row vectors and compute inter-pixel difference sequences
  const rowMeans: number[] = [];
  const rowVariances: number[] = [];

  for (let y = 0; y < height; y++) {
    let sum = 0;
    let sumSq = 0;
    for (let x = 0; x < width; x++) {
      const px = (y * width + x) * 4;
      const luma =
        0.299 * data[px] + 0.587 * data[px + 1] + 0.114 * data[px + 2];
      sum += luma;
      sumSq += luma * luma;
    }
    const mean = sum / width;
    const variance = sumSq / width - mean * mean;
    rowMeans.push(mean);
    rowVariances.push(variance);
  }

  // Compute FFT-like frequency content: sum of absolute differences of row means
  // Natural images: row means change smoothly (low frequency)
  // Spread-spectrum stego: injects high-frequency variations into row means
  const diffs: number[] = [];
  for (let y = 1; y < height; y++) {
    diffs.push(Math.abs(rowMeans[y] - rowMeans[y - 1]));
  }

  const meanDiff = diffs.reduce((a, b) => a + b, 0) / diffs.length;
  const varianceDiff =
    diffs.reduce((a, b) => a + (b - meanDiff) ** 2, 0) / diffs.length;
  const stdDiff = Math.sqrt(varianceDiff);

  // Count rows with unusually high mean-difference (> 3 sigma)
  const outlierRows: number[] = [];
  for (let i = 0; i < diffs.length; i++) {
    if (diffs[i] > meanDiff + 3 * stdDiff) {
      outlierRows.push(i + 1);
    }
  }

  // Column analysis
  const colMeans: number[] = [];
  for (let x = 0; x < width; x++) {
    let sum = 0;
    for (let y = 0; y < height; y++) {
      const px = (y * width + x) * 4;
      sum += 0.299 * data[px] + 0.587 * data[px + 1] + 0.114 * data[px + 2];
    }
    colMeans.push(sum / height);
  }

  const colDiffs: number[] = [];
  for (let x = 1; x < width; x++) {
    colDiffs.push(Math.abs(colMeans[x] - colMeans[x - 1]));
  }
  const colMeanDiff = colDiffs.reduce((a, b) => a + b, 0) / colDiffs.length;
  const colVarianceDiff =
    colDiffs.reduce((a, b) => a + (b - colMeanDiff) ** 2, 0) / colDiffs.length;
  const colStdDiff = Math.sqrt(colVarianceDiff);
  const colOutliers: number[] = [];
  for (let i = 0; i < colDiffs.length; i++) {
    if (colDiffs[i] > colMeanDiff + 3 * colStdDiff) colOutliers.push(i + 1);
  }

  // Kurtosis of row-mean differences (spread spectrum increases kurtosis)
  const m4 = diffs.reduce((a, b) => a + (b - meanDiff) ** 4, 0) / diffs.length;
  const kurtosis = varianceDiff > 0 ? m4 / varianceDiff ** 2 - 3 : 0;

  // Natural images: kurtosis 0-5; spread spectrum: kurtosis > 8
  const anomalyFromKurtosis = Math.min(0.6, Math.max(0, (kurtosis - 3) / 20));
  const anomalyFromOutliers = Math.min(
    0.4,
    ((outlierRows.length + colOutliers.length) / (height + width)) * 20,
  );
  const anomalyScore = Math.min(1, anomalyFromKurtosis + anomalyFromOutliers);

  // Mark outlier row bands as suspicious
  for (const row of outlierRows.slice(0, 20)) {
    suspiciousRegions.push([0, row, width, 4]);
  }

  const confidence = Math.round(anomalyScore * 100);

  return {
    technique: "SpreadSpectrum" as DetectionTechnique,
    confidence,
    anomalyScore,
    details: `Row mean kurtosis: ${kurtosis.toFixed(2)} (natural < 5, stego > 8). Row outliers: ${outlierRows.length}, Column outliers: ${colOutliers.length}. Mean row-diff: ${meanDiff.toFixed(2)}±${stdDiff.toFixed(2)}. ${kurtosis > 8 ? "High kurtosis suggests spread-spectrum encoded signal." : "Frequency distribution appears natural."}`,
    suspiciousRegions,
  };
}

// ─── Technique 6: File Appending Detection ────────────────────────────────────

export function detectFileAppending(
  buffer: ArrayBuffer,
  _filename: string,
): DetectionResult & { appendedBytes: number; appendedText: string | null } {
  const bytes = new Uint8Array(buffer);
  const suspiciousRegions: [number, number, number, number][] = [];

  const isJPEG = bytes[0] === 0xff && bytes[1] === 0xd8;
  const isPNG = bytes[0] === 0x89 && bytes[1] === 0x50;

  let containerEnd = -1;
  let appendedText: string | null = null;
  let appendedBytes = 0;

  if (isJPEG) {
    // Scan for the LAST EOI marker (0xFF 0xD9)
    for (let i = bytes.length - 2; i >= 0; i--) {
      if (bytes[i] === 0xff && bytes[i + 1] === 0xd9) {
        containerEnd = i + 2;
        break;
      }
    }
  } else if (isPNG) {
    // Scan for IEND chunk: type 0x49454e44, crc 0xae426082
    for (let i = 0; i < bytes.length - 12; i++) {
      if (
        bytes[i] === 0x49 &&
        bytes[i + 1] === 0x45 &&
        bytes[i + 2] === 0x4e &&
        bytes[i + 3] === 0x44
      ) {
        containerEnd = i + 8; // IEND type (4) + CRC (4)
        break;
      }
    }
  }

  if (containerEnd >= 0 && containerEnd < bytes.length) {
    appendedBytes = bytes.length - containerEnd;
    if (appendedBytes > 0) {
      // Try to decode appended data as UTF-8
      try {
        const appended = bytes.slice(containerEnd);
        const decoder = new TextDecoder("utf-8", { fatal: false });
        const raw = decoder.decode(appended);
        // Check if it's mostly printable
        const printable = raw.replace(/[^\x20-\x7E\n\r\t]/g, "");
        if (printable.length / raw.length > 0.6) {
          appendedText = printable.slice(0, 2048);
        } else {
          // Try to detect 7z/zip/rar signatures
          const sig = Array.from(appended.slice(0, 8))
            .map((b) => b.toString(16).padStart(2, "0"))
            .join(" ");
          appendedText = `[Binary data — magic bytes: ${sig}]`;
        }
      } catch {
        appendedText = "[Binary data — decode error]";
      }
    }
  }

  const anomalyScore =
    appendedBytes > 0 ? Math.min(1, 0.5 + appendedBytes / 10000) : 0;
  const confidence = Math.round(anomalyScore * 100);

  return {
    technique: "FileAppending" as DetectionTechnique,
    confidence,
    anomalyScore,
    details:
      appendedBytes > 0
        ? `CRITICAL: ${appendedBytes.toLocaleString()} bytes found after ${isJPEG ? "JPEG EOI" : "PNG IEND"} marker at offset ${containerEnd}. ${appendedText ? `Decoded preview: "${appendedText.slice(0, 100)}..."` : "Binary payload detected."} This is a classic polyglot file technique.`
        : `No data found after ${isJPEG ? "JPEG EOI" : isPNG ? "PNG IEND" : "container"} marker. File structure appears intact.`,
    suspiciousRegions,
    appendedBytes,
    appendedText,
  } as DetectionResult & { appendedBytes: number; appendedText: string | null };
}

// ─── Visualization: Heatmap ───────────────────────────────────────────────────

export function generateHeatmap(
  imageData: ImageData,
  allDetections: DetectionResult[],
): string {
  const { width, height } = imageData;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;

  // Draw original image as base
  ctx.putImageData(imageData, 0, 0);

  // Build a per-pixel heat score by accumulating suspicious region scores
  const heatCanvas = document.createElement("canvas");
  heatCanvas.width = width;
  heatCanvas.height = height;
  const heatCtx = heatCanvas.getContext("2d")!;

  const heatData = heatCtx.createImageData(width, height);
  const scores = new Float32Array(width * height);

  for (const detection of allDetections) {
    const weight = detection.anomalyScore;
    for (const region of detection.suspiciousRegions ?? []) {
      const [rx, ry, rw, rh] = region;
      for (let dy = 0; dy < rh && ry + dy < height; dy++) {
        for (let dx = 0; dx < rw && rx + dx < width; dx++) {
          scores[(ry + dy) * width + (rx + dx)] += weight;
        }
      }
    }
  }

  const maxScore = Math.max(...scores) || 1;

  for (let i = 0; i < scores.length; i++) {
    const t = scores[i] / maxScore;
    const idx = i * 4;
    if (t < 0.01) {
      heatData.data[idx + 3] = 0; // transparent
    } else if (t < 0.5) {
      // Yellow
      heatData.data[idx] = 255;
      heatData.data[idx + 1] = Math.round(255 * (1 - t));
      heatData.data[idx + 2] = 0;
      heatData.data[idx + 3] = Math.round(180 * t);
    } else {
      // Red
      heatData.data[idx] = 255;
      heatData.data[idx + 1] = 0;
      heatData.data[idx + 2] = 0;
      heatData.data[idx + 3] = Math.round(200 * t);
    }
  }

  heatCtx.putImageData(heatData, 0, 0);

  // Composite: original + heatmap overlay
  ctx.globalAlpha = 0.65;
  ctx.drawImage(heatCanvas, 0, 0);
  ctx.globalAlpha = 1;

  return canvas.toDataURL("image/png");
}

// ─── Visualization: LSB Layer ─────────────────────────────────────────────────

export function generateLSBLayer(imageData: ImageData): string {
  const { data, width, height } = imageData;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  const out = ctx.createImageData(width, height);

  for (let i = 0; i < data.length; i += 4) {
    // Amplify LSB to full range: 0→0, 1→255
    out.data[i] = (data[i] & 1) * 255;
    out.data[i + 1] = (data[i + 1] & 1) * 255;
    out.data[i + 2] = (data[i + 2] & 1) * 255;
    out.data[i + 3] = 255;
  }

  ctx.putImageData(out, 0, 0);
  return canvas.toDataURL("image/png");
}

// ─── Overall Scoring ──────────────────────────────────────────────────────────

const TECHNIQUE_WEIGHTS: Record<DetectionTechnique, number> = {
  LSB: 0.25,
  DCT: 0.15,
  Metadata: 0.2,
  PaletteBased: 0.15,
  SpreadSpectrum: 0.1,
  FileAppending: 0.15,
};

function computeOverallScore(detections: DetectionResult[]): {
  score: number;
  riskLevel: RiskLevel;
} {
  let weighted = 0;
  for (const d of detections) {
    weighted += d.anomalyScore * TECHNIQUE_WEIGHTS[d.technique];
  }
  const riskLevel: RiskLevel =
    weighted >= 0.6 ? "High" : weighted >= 0.3 ? "Medium" : "Low";
  return { score: weighted, riskLevel };
}

// ─── Master Scan Function ─────────────────────────────────────────────────────

export async function scanImage(
  file: File,
  onProgress?: (progress: AnalysisProgress) => void,
): Promise<
  FullScanResult & {
    metadataFields: MetadataField[];
    appendedText: string | null;
  }
> {
  const report = (phase: string, percentage: number) =>
    onProgress?.({ phase, percentage });

  report("Loading image…", 5);
  const { imageData } = await loadImageToCanvas(file);

  report("Reading file buffer…", 10);
  const buffer = await file.arrayBuffer();

  report("Running LSB analysis…", 18);
  const lsbResult = detectLSB(imageData);

  report("Running DCT analysis…", 32);
  const dctResult = detectDCT(imageData);

  report("Running metadata analysis…", 48);
  const metaResult = detectMetadata(buffer, file.name);

  report("Running palette analysis…", 60);
  const paletteResult = detectPalette(imageData);

  report("Running spread-spectrum analysis…", 72);
  const ssResult = detectSpreadSpectrum(imageData);

  report("Running file-appending analysis…", 84);
  const appendResult = detectFileAppending(buffer, file.name);

  report("Generating visualizations…", 90);

  const detections: DetectionResult[] = [
    lsbResult,
    dctResult,
    metaResult,
    paletteResult,
    ssResult,
    appendResult,
  ];

  const heatmapDataUrl = generateHeatmap(imageData, detections);
  const lsbLayerDataUrl = generateLSBLayer(imageData);

  report("Computing risk score…", 96);
  const { score, riskLevel } = computeOverallScore(detections);

  // Extracted text: prefer appended data, fall back to LSB decoded text
  const extractedText =
    appendResult.appendedText ??
    (
      lsbResult as DetectionResult & {
        extractedBits: number[];
        extractedText?: string | null;
      }
    ).extractedText ??
    null;

  report("Done", 100);

  return {
    riskLevel,
    overallConfidence: Math.round(Math.min(100, score * 150)),
    detections,
    heatmapDataUrl,
    lsbLayerDataUrl,
    extractedText,
    metadataFields: metaResult.metadataFields,
    appendedText: appendResult.appendedText,
  };
}

// ─── Mitigation Engine ────────────────────────────────────────────────────────

import type { MitigationTechnique } from "@/types/index";

export async function applyMitigation(
  file: File,
  technique: MitigationTechnique,
  scanResult?: FullScanResult,
): Promise<string> {
  const { imageData, width, height } = await loadImageToCanvas(file);
  const data = new Uint8ClampedArray(imageData.data);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;

  switch (technique) {
    case "LSBCleaning": {
      // Zero out LSB of R, G, B channels
      for (let i = 0; i < data.length; i += 4) {
        data[i] = data[i] & 0xfe;
        data[i + 1] = data[i + 1] & 0xfe;
        data[i + 2] = data[i + 2] & 0xfe;
      }
      const clean = new ImageData(data, width, height);
      ctx.putImageData(clean, 0, 0);
      return canvas.toDataURL("image/png");
    }

    case "MetadataRemoval": {
      // Re-draw image onto canvas (strips all metadata) → export as PNG
      ctx.putImageData(imageData, 0, 0);
      return canvas.toDataURL("image/png");
    }

    case "Recompression": {
      // Convert to JPEG lossy (breaks lossless stego)
      ctx.putImageData(imageData, 0, 0);
      return canvas.toDataURL("image/jpeg", 0.85);
    }

    case "NoiseInjection": {
      // Add ±2 random noise to every channel
      for (let i = 0; i < data.length; i += 4) {
        data[i] = clamp(data[i] + (Math.random() * 4 - 2));
        data[i + 1] = clamp(data[i + 1] + (Math.random() * 4 - 2));
        data[i + 2] = clamp(data[i + 2] + (Math.random() * 4 - 2));
      }
      const noisy = new ImageData(data, width, height);
      ctx.putImageData(noisy, 0, 0);
      return canvas.toDataURL("image/png");
    }

    case "Resize": {
      // Downscale to 90% and back up (destroys spatial stego)
      const tempCanvas = document.createElement("canvas");
      tempCanvas.width = Math.round(width * 0.9);
      tempCanvas.height = Math.round(height * 0.9);
      const tempCtx = tempCanvas.getContext("2d")!;
      tempCtx.drawImage(canvas, 0, 0); // needs original drawn first

      // Draw original to temp, then back to full size
      const origCanvas = document.createElement("canvas");
      origCanvas.width = width;
      origCanvas.height = height;
      const origCtx = origCanvas.getContext("2d")!;
      origCtx.putImageData(imageData, 0, 0);

      tempCtx.drawImage(origCanvas, 0, 0, tempCanvas.width, tempCanvas.height);
      ctx.drawImage(tempCanvas, 0, 0, width, height);
      return canvas.toDataURL("image/png");
    }

    case "AISmartCleaning": {
      // Apply LSB cleaning + noise injection ONLY to suspicious regions from scan
      const regions: [number, number, number, number][] = scanResult
        ? scanResult.detections.flatMap((d) => d.suspiciousRegions ?? [])
        : [];

      // Build set of suspicious pixel indices
      const suspiciousSet = new Set<number>();
      for (const region of regions) {
        const [rx, ry, rw, rh] = region;
        for (let dy = 0; dy < rh && ry + dy < height; dy++) {
          for (let dx = 0; dx < rw && rx + dx < width; dx++) {
            suspiciousSet.add((ry + dy) * width + (rx + dx));
          }
        }
      }

      for (let i = 0; i < data.length; i += 4) {
        const pixIdx = i / 4;
        if (suspiciousSet.has(pixIdx)) {
          // LSB clean + slight noise in suspicious regions
          data[i] = clamp((data[i] & 0xfe) + Math.random() * 2);
          data[i + 1] = clamp((data[i + 1] & 0xfe) + Math.random() * 2);
          data[i + 2] = clamp((data[i + 2] & 0xfe) + Math.random() * 2);
        }
      }

      const aiClean = new ImageData(data, width, height);
      ctx.putImageData(aiClean, 0, 0);
      return canvas.toDataURL("image/png");
    }

    default:
      ctx.putImageData(imageData, 0, 0);
      return canvas.toDataURL("image/png");
  }
}

export type { MetadataField };
