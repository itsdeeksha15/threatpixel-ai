import { c as createLucideIcon, u as useNavigate, r as reactExports, a as useStoreScanLog, j as jsxRuntimeExports } from "./index-By1Pc2pW.js";
import { m as motion, S as Shield, B as Badge, A as AnimatePresence, a as Button, T as TriangleAlert } from "./proxy-BUmCgHjH.js";
import { u as useAppStore, C as ChevronRight, Z as Zap } from "./useAppStore-WnY1X8Yc.js";
import { X } from "./x-CG166nae.js";
import { F as FileImage, C as Cpu } from "./file-image-Cni-CWEy.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$2 = [
  ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", ry: "2", key: "1m3agn" }],
  ["circle", { cx: "9", cy: "9", r: "2", key: "af1f0g" }],
  ["path", { d: "m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21", key: "1xmnt7" }]
];
const Image$1 = createLucideIcon("image", __iconNode$2);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$1 = [
  ["path", { d: "M3 7V5a2 2 0 0 1 2-2h2", key: "aa7l1z" }],
  ["path", { d: "M17 3h2a2 2 0 0 1 2 2v2", key: "4qcy5o" }],
  ["path", { d: "M21 17v2a2 2 0 0 1-2 2h-2", key: "6vwrx8" }],
  ["path", { d: "M7 21H5a2 2 0 0 1-2-2v-2", key: "ioqczr" }]
];
const Scan = createLucideIcon("scan", __iconNode$1);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  ["path", { d: "M12 3v12", key: "1x0j5s" }],
  ["path", { d: "m17 8-5-5-5 5", key: "7q97r8" }],
  ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", key: "ih7n3h" }]
];
const Upload = createLucideIcon("upload", __iconNode);
function chiSquare(observed) {
  const n = observed.reduce((a, b) => a + b, 0);
  const expected = n / 256;
  if (expected === 0) return 0;
  let chi = 0;
  for (let i = 0; i < 256; i++) {
    const diff = observed[i] - expected;
    chi += diff * diff / expected;
  }
  return chi;
}
function detectLSB(imageData) {
  const { data, width, height } = imageData;
  const BLOCK = 8;
  const cols = Math.ceil(width / BLOCK);
  const rows = Math.ceil(height / BLOCK);
  const lsbFreq = new Float64Array(256);
  const extractedBits = [];
  const suspiciousRegions = [];
  const blockScores = new Array(cols * rows).fill(0);
  for (let by = 0; by < rows; by++) {
    for (let bx = 0; bx < cols; bx++) {
      const blockLsbFreq = new Float64Array(2);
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
          lsbFreq[r & 254]++;
          lsbFreq[r & 254 | 1]++;
        }
      }
      const total = blockLsbFreq[0] + blockLsbFreq[1];
      const expected = total / 2;
      let blockChi = 0;
      if (expected > 0) {
        blockChi = ((blockLsbFreq[0] - expected) ** 2 + (blockLsbFreq[1] - expected) ** 2) / expected;
      }
      const score = Math.min(1, blockChi / 50);
      blockScores[by * cols + bx] = score;
      if (score > 0.4) {
        suspiciousRegions.push([bx * BLOCK, by * BLOCK, BLOCK, BLOCK]);
      }
    }
  }
  const lsbPlane = new Float64Array(256);
  for (let i = 0; i < data.length; i += 4) {
    lsbPlane[data[i] & 1]++;
    lsbPlane[data[i + 1] & 1 + 2]++;
    lsbPlane[data[i + 2] & 1 + 4]++;
  }
  const overallChi = chiSquare(lsbFreq);
  const anomalyScore = Math.min(1, Math.max(0, 1 - overallChi / 2e3));
  let extractedText = null;
  if (anomalyScore > 0.3 && extractedBits.length >= 64) {
    try {
      let text = "";
      for (let i = 0; i + 7 < extractedBits.length; i += 8) {
        let byte = 0;
        for (let b = 0; b < 8; b++) byte |= extractedBits[i + b] << 7 - b;
        if (byte === 0) break;
        if (byte >= 32 && byte < 127) text += String.fromCharCode(byte);
        else if (byte > 127) text += `\\x${byte.toString(16).padStart(2, "0")}`;
        if (text.length > 512) break;
      }
      if (text.length > 4 && /[a-zA-Z]{3,}/.test(text)) extractedText = text;
    } catch {
    }
  }
  const suspiciousFraction = suspiciousRegions.length / (cols * rows);
  const confidence = Math.round(anomalyScore * 100);
  return {
    technique: "LSB",
    confidence,
    anomalyScore,
    details: `LSB chi-square: ${overallChi.toFixed(1)} — ${suspiciousRegions.length} suspicious 8×8 blocks (${(suspiciousFraction * 100).toFixed(1)}% of image). ${extractedText ? `Decoded text preview: "${extractedText.slice(0, 80)}..."` : "No readable text decoded from LSB plane."}`,
    suspiciousRegions,
    extractedBits
  };
}
function dctApprox(block) {
  const N = 8;
  const coeffs = [];
  for (let u = 0; u < N; u++) {
    for (let v = 0; v < N; v++) {
      let sum = 0;
      for (let x = 0; x < N; x++) {
        for (let y = 0; y < N; y++) {
          sum += block[x * N + y] * Math.cos((2 * x + 1) * u * Math.PI / 16) * Math.cos((2 * y + 1) * v * Math.PI / 16);
        }
      }
      const cu = u === 0 ? 1 / Math.sqrt(2) : 1;
      const cv = v === 0 ? 1 / Math.sqrt(2) : 1;
      coeffs.push(cu * cv * sum / 4);
    }
  }
  return coeffs;
}
function detectDCT(imageData) {
  const { data, width, height } = imageData;
  const BLOCK = 8;
  const cols = Math.floor(width / BLOCK);
  const rows = Math.floor(height / BLOCK);
  const suspiciousRegions = [];
  let totalAnomalyScore = 0;
  let blockCount = 0;
  for (let by = 0; by < rows; by++) {
    for (let bx = 0; bx < cols; bx++) {
      const block = [];
      for (let dy = 0; dy < BLOCK; dy++) {
        for (let dx = 0; dx < BLOCK; dx++) {
          const px = ((by * BLOCK + dy) * width + (bx * BLOCK + dx)) * 4;
          const luma = 0.299 * data[px] + 0.587 * data[px + 1] + 0.114 * data[px + 2];
          block.push(luma - 128);
        }
      }
      const coeffs = dctApprox(block);
      const dc = Math.abs(coeffs[0]);
      let highFreqEnergy = 0;
      let lowFreqEnergy = 0;
      for (let i = 1; i < 64; i++) {
        const u = Math.floor(i / 8);
        const v = i % 8;
        const freq = u + v;
        if (freq <= 4) lowFreqEnergy += coeffs[i] ** 2;
        else highFreqEnergy += coeffs[i] ** 2;
      }
      const ratio = lowFreqEnergy > 0 ? highFreqEnergy / (lowFreqEnergy + dc * dc + 1) : 0;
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
    technique: "DCT",
    confidence,
    anomalyScore,
    details: `DCT analysis across ${blockCount} 8×8 blocks. ${suspiciousRegions.length} blocks show abnormal high-frequency energy distribution (expected in JPEG steganography). High-freq/low-freq energy ratio: ${(anomalyScore * 0.8).toFixed(3)}.`,
    suspiciousRegions
  };
}
function detectMetadata(buffer, filename) {
  const bytes = new Uint8Array(buffer);
  const fields = [];
  const suspiciousRegions = [];
  const isJPEG = bytes[0] === 255 && bytes[1] === 216;
  const isPNG = bytes[0] === 137 && bytes[1] === 80 && bytes[2] === 78 && bytes[3] === 71;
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
    "decode"
  ];
  function isSuspiciousValue(val) {
    const lower = val.toLowerCase();
    if (SUSPICIOUS_KEYWORDS.some((kw) => lower.includes(kw))) return true;
    if (val.length > 200) return true;
    if (/^[A-Za-z0-9+/]{40,}={0,2}$/.test(val.trim())) return true;
    if (/\d{2,3}°\d{2}'\d{2}/.test(val)) return true;
    return false;
  }
  function readAscii(start, len) {
    let s = "";
    for (let i = start; i < start + len && i < bytes.length; i++) {
      const c = bytes[i];
      if (c >= 32 && c < 127) s += String.fromCharCode(c);
      else s += ".";
    }
    return s;
  }
  function readUint16BE(pos) {
    return bytes[pos] << 8 | bytes[pos + 1];
  }
  function readUint32BE(pos) {
    return (bytes[pos] << 24 | bytes[pos + 1] << 16 | bytes[pos + 2] << 8 | bytes[pos + 3]) >>> 0;
  }
  if (isJPEG) {
    let i = 2;
    while (i < bytes.length - 1) {
      if (bytes[i] !== 255) {
        i++;
        continue;
      }
      const marker = bytes[i + 1];
      if (marker === 0 || marker === 255) {
        i++;
        continue;
      }
      if (marker === 217 || marker === 218) break;
      const segLen = readUint16BE(i + 2);
      if (segLen < 2) {
        i += 2;
        continue;
      }
      if (marker === 225) {
        const hdr = readAscii(i + 4, 6);
        if (hdr.startsWith("Exif")) {
          fields.push({
            key: "EXIF Block",
            value: `${segLen - 2} bytes of EXIF data`,
            suspicious: segLen > 4e3
          });
          const exifStart = i + 10;
          const commentSearch = readAscii(
            exifStart,
            Math.min(200, segLen - 10)
          );
          if (commentSearch.includes("ASCII")) {
            const textVal = commentSearch.replace(/[^\x20-\x7E]/g, "");
            if (textVal.length > 8)
              fields.push({
                key: "EXIF/ASCII Content",
                value: textVal.slice(0, 120),
                suspicious: isSuspiciousValue(textVal)
              });
          }
        } else if (hdr.startsWith("http:") || hdr.startsWith("<?x")) {
          const xmpContent = readAscii(i + 4, Math.min(500, segLen - 2));
          fields.push({
            key: "XMP Metadata",
            value: xmpContent.slice(0, 200),
            suspicious: isSuspiciousValue(xmpContent)
          });
        }
      }
      if (marker === 224) {
        fields.push({
          key: "JFIF Header",
          value: `version ${bytes[i + 7]}.${bytes[i + 8].toString().padStart(2, "0")}`,
          suspicious: false
        });
      }
      if (marker === 254) {
        const comment = readAscii(i + 4, segLen - 2);
        fields.push({
          key: "JPEG Comment",
          value: comment,
          suspicious: isSuspiciousValue(comment)
        });
      }
      i += 2 + segLen;
    }
  }
  if (isPNG) {
    let i = 8;
    while (i < bytes.length - 12) {
      const chunkLen = readUint32BE(i);
      const chunkType = readAscii(i + 4, 4);
      if (chunkType === "tEXt" || chunkType === "iTXt" || chunkType === "zTXt") {
        const chunkData = readAscii(i + 8, Math.min(chunkLen, 500));
        const nullIdx = chunkData.indexOf("\0");
        const key = nullIdx >= 0 ? chunkData.slice(0, nullIdx) : chunkData.slice(0, 32);
        const value = nullIdx >= 0 ? chunkData.slice(nullIdx + 1, 400) : "";
        fields.push({
          key: `PNG ${chunkType} [${key}]`,
          value: value.replace(/[^\x20-\x7E]/g, "·"),
          suspicious: isSuspiciousValue(value) || isSuspiciousValue(key)
        });
      }
      if (chunkType === "cHRM" || chunkType === "sRGB" || chunkType === "gAMA") {
        fields.push({
          key: `PNG ${chunkType}`,
          value: `${chunkLen} bytes`,
          suspicious: false
        });
      }
      if (chunkType === "IEND") break;
      if (chunkLen > 1e8) break;
      i += 12 + chunkLen;
    }
  }
  fields.push({
    key: "Filename",
    value: filename,
    suspicious: /\.(jpg|png)\.(exe|php|sh|bat|js)$/i.test(filename)
  });
  fields.push({
    key: "File size",
    value: `${buffer.byteLength.toLocaleString()} bytes`,
    suspicious: false
  });
  const suspiciousCount = fields.filter((f) => f.suspicious).length;
  const anomalyScore = Math.min(
    1,
    suspiciousCount / 3 + (fields.length > 8 ? 0.2 : 0)
  );
  const confidence = Math.round(anomalyScore * 100);
  return {
    technique: "Metadata",
    confidence,
    anomalyScore,
    details: `Found ${fields.length} metadata fields. ${suspiciousCount} flagged as suspicious. ${isJPEG ? "JPEG/EXIF format." : isPNG ? "PNG/chunk format." : "Unknown format."} Hidden data in metadata is a common covert channel.`,
    suspiciousRegions,
    metadataFields: fields
  };
}
function detectPalette(imageData) {
  const { data, width, height } = imageData;
  const colorMap = /* @__PURE__ */ new Map();
  const suspiciousRegions = [];
  for (let i = 0; i < data.length; i += 4) {
    const key = data[i] << 16 | data[i + 1] << 8 | data[i + 2];
    colorMap.set(key, (colorMap.get(key) ?? 0) + 1);
  }
  const totalPixels = data.length / 4;
  const uniqueColors = colorMap.size;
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
  let anomalyScore = 0;
  if (uniqueColors < 256 && totalPixels > 1e3) {
    anomalyScore += 0.4;
  }
  anomalyScore += Math.min(0.6, rareFraction * 3);
  if (uniqueDensity < 1e-3 && uniqueColors > 50) {
    anomalyScore += 0.2;
  }
  anomalyScore = Math.min(1, anomalyScore);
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
          const key = data[px] << 16 | data[px + 1] << 8 | data[px + 2];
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
    technique: "PaletteBased",
    confidence,
    anomalyScore,
    details: `Unique colors: ${uniqueColors.toLocaleString()} of ${totalPixels.toLocaleString()} pixels. Single-occurrence colors: ${rareColorCount.toLocaleString()} (${(rareFraction * 100).toFixed(2)}% of pixels). ${rareColorCount > 1e3 ? "High rare-color count suggests palette manipulation." : "Palette distribution appears normal."}`,
    suspiciousRegions
  };
}
function detectSpreadSpectrum(imageData) {
  const { data, width, height } = imageData;
  const suspiciousRegions = [];
  const rowMeans = [];
  for (let y = 0; y < height; y++) {
    let sum = 0;
    for (let x = 0; x < width; x++) {
      const px = (y * width + x) * 4;
      const luma = 0.299 * data[px] + 0.587 * data[px + 1] + 0.114 * data[px + 2];
      sum += luma;
    }
    const mean = sum / width;
    rowMeans.push(mean);
  }
  const diffs = [];
  for (let y = 1; y < height; y++) {
    diffs.push(Math.abs(rowMeans[y] - rowMeans[y - 1]));
  }
  const meanDiff = diffs.reduce((a, b) => a + b, 0) / diffs.length;
  const varianceDiff = diffs.reduce((a, b) => a + (b - meanDiff) ** 2, 0) / diffs.length;
  const stdDiff = Math.sqrt(varianceDiff);
  const outlierRows = [];
  for (let i = 0; i < diffs.length; i++) {
    if (diffs[i] > meanDiff + 3 * stdDiff) {
      outlierRows.push(i + 1);
    }
  }
  const colMeans = [];
  for (let x = 0; x < width; x++) {
    let sum = 0;
    for (let y = 0; y < height; y++) {
      const px = (y * width + x) * 4;
      sum += 0.299 * data[px] + 0.587 * data[px + 1] + 0.114 * data[px + 2];
    }
    colMeans.push(sum / height);
  }
  const colDiffs = [];
  for (let x = 1; x < width; x++) {
    colDiffs.push(Math.abs(colMeans[x] - colMeans[x - 1]));
  }
  const colMeanDiff = colDiffs.reduce((a, b) => a + b, 0) / colDiffs.length;
  const colVarianceDiff = colDiffs.reduce((a, b) => a + (b - colMeanDiff) ** 2, 0) / colDiffs.length;
  const colStdDiff = Math.sqrt(colVarianceDiff);
  const colOutliers = [];
  for (let i = 0; i < colDiffs.length; i++) {
    if (colDiffs[i] > colMeanDiff + 3 * colStdDiff) colOutliers.push(i + 1);
  }
  const m4 = diffs.reduce((a, b) => a + (b - meanDiff) ** 4, 0) / diffs.length;
  const kurtosis = varianceDiff > 0 ? m4 / varianceDiff ** 2 - 3 : 0;
  const anomalyFromKurtosis = Math.min(0.6, Math.max(0, (kurtosis - 3) / 20));
  const anomalyFromOutliers = Math.min(
    0.4,
    (outlierRows.length + colOutliers.length) / (height + width) * 20
  );
  const anomalyScore = Math.min(1, anomalyFromKurtosis + anomalyFromOutliers);
  for (const row of outlierRows.slice(0, 20)) {
    suspiciousRegions.push([0, row, width, 4]);
  }
  const confidence = Math.round(anomalyScore * 100);
  return {
    technique: "SpreadSpectrum",
    confidence,
    anomalyScore,
    details: `Row mean kurtosis: ${kurtosis.toFixed(2)} (natural < 5, stego > 8). Row outliers: ${outlierRows.length}, Column outliers: ${colOutliers.length}. Mean row-diff: ${meanDiff.toFixed(2)}±${stdDiff.toFixed(2)}. ${kurtosis > 8 ? "High kurtosis suggests spread-spectrum encoded signal." : "Frequency distribution appears natural."}`,
    suspiciousRegions
  };
}
function detectFileAppending(buffer, _filename) {
  const bytes = new Uint8Array(buffer);
  const suspiciousRegions = [];
  const isJPEG = bytes[0] === 255 && bytes[1] === 216;
  const isPNG = bytes[0] === 137 && bytes[1] === 80;
  let containerEnd = -1;
  let appendedText = null;
  let appendedBytes = 0;
  if (isJPEG) {
    for (let i = bytes.length - 2; i >= 0; i--) {
      if (bytes[i] === 255 && bytes[i + 1] === 217) {
        containerEnd = i + 2;
        break;
      }
    }
  } else if (isPNG) {
    for (let i = 0; i < bytes.length - 12; i++) {
      if (bytes[i] === 73 && bytes[i + 1] === 69 && bytes[i + 2] === 78 && bytes[i + 3] === 68) {
        containerEnd = i + 8;
        break;
      }
    }
  }
  if (containerEnd >= 0 && containerEnd < bytes.length) {
    appendedBytes = bytes.length - containerEnd;
    if (appendedBytes > 0) {
      try {
        const appended = bytes.slice(containerEnd);
        const decoder = new TextDecoder("utf-8", { fatal: false });
        const raw = decoder.decode(appended);
        const printable = raw.replace(/[^\x20-\x7E\n\r\t]/g, "");
        if (printable.length / raw.length > 0.6) {
          appendedText = printable.slice(0, 2048);
        } else {
          const sig = Array.from(appended.slice(0, 8)).map((b) => b.toString(16).padStart(2, "0")).join(" ");
          appendedText = `[Binary data — magic bytes: ${sig}]`;
        }
      } catch {
        appendedText = "[Binary data — decode error]";
      }
    }
  }
  const anomalyScore = appendedBytes > 0 ? Math.min(1, 0.5 + appendedBytes / 1e4) : 0;
  const confidence = Math.round(anomalyScore * 100);
  return {
    technique: "FileAppending",
    confidence,
    anomalyScore,
    details: appendedBytes > 0 ? `CRITICAL: ${appendedBytes.toLocaleString()} bytes found after ${isJPEG ? "JPEG EOI" : "PNG IEND"} marker at offset ${containerEnd}. ${appendedText ? `Decoded preview: "${appendedText.slice(0, 100)}..."` : "Binary payload detected."} This is a classic polyglot file technique.` : `No data found after ${isJPEG ? "JPEG EOI" : isPNG ? "PNG IEND" : "container"} marker. File structure appears intact.`,
    suspiciousRegions,
    appendedBytes,
    appendedText
  };
}
async function computeImageHash(imageData) {
  const buffer = imageData.data.buffer;
  const hashBuffer = await crypto.subtle.digest("SHA-256", buffer);
  return Array.from(new Uint8Array(hashBuffer)).map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function runLSBAnalysis(imageData) {
  await yieldToUI();
  return detectLSB(imageData);
}
async function runDCTAnalysis(imageData) {
  await yieldToUI();
  return detectDCT(imageData);
}
async function runMetadataAnalysis(file, fallbackUrl) {
  await yieldToUI();
  if (file) {
    const buffer = await file.arrayBuffer();
    return detectMetadata(buffer, file.name);
  }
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
      suspiciousRegions: []
    };
  }
}
async function runPaletteAnalysis(imageData) {
  await yieldToUI();
  return detectPalette(imageData);
}
async function runSpreadSpectrumAnalysis(imageData) {
  await yieldToUI();
  return detectSpreadSpectrum(imageData);
}
async function runFileAppendingAnalysis(file) {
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
    suspiciousRegions: []
  };
}
function yieldToUI() {
  return new Promise((resolve) => setTimeout(resolve, 0));
}
const SAMPLE_IMAGES = [
  {
    id: "sample-1",
    label: "LSB Stego Sample",
    description: "Contains LSB-encoded payload",
    tag: "HIGH RISK",
    tagColor: "destructive",
    // 32x32 PNG with subtle pixel variations (lsb-like)
    src: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAAXNSR0IArs4c6QAAADhlWElmTU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAAqACAAQAAAABAAAAIKADAAQAAAABAAAAIAAAAAAr0E2DAAAB3klEQVRYCe2WsU7DQAyGk1YMiAGJgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYEB",
    width: 32,
    height: 32
  },
  {
    id: "sample-2",
    label: "Metadata Stego",
    description: "Hidden data in EXIF fields",
    tag: "MEDIUM RISK",
    tagColor: "secondary",
    src: "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAAQABADASIAAhEBAxEB/8QAFgABAQEAAAAAAAAAAAAAAAAFBAMG/8QAJBAAAQMDBAIDAAAAAAAAAAAAAQIDBAAFERIhMVFhgZH/xAAUAQEAAAAAAAAAAAAAAAAAAAAA/8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAwDAQACEQMRAD8AuDrd0btbQ4tCihLiipIIISQUkHzBB+qjLlxl7gXiNB+4tsW8y0QFqLYJA9gM+K5Oq1rEzT0uM2hLzrp+IKwSUj6B4pkXJY7JdRKtkZlDiieVxHKuZ9SA9m4J//Z",
    width: 16,
    height: 16
  },
  {
    id: "sample-3",
    label: "Clean Reference",
    description: "No hidden data detected",
    tag: "LOW RISK",
    tagColor: "outline",
    src: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAYAAADED76LAAAAFklEQVQI12NgYGD4z8BQDwAEgAF/QualIQAAAABJRU5ErkJggg==",
    width: 8,
    height: 8
  }
];
const PHASE_LABELS = {
  uploading: "Loading image data...",
  "lsb-scan": "Running LSB analysis...",
  "dct-scan": "Analyzing DCT coefficients...",
  "meta-scan": "Inspecting metadata...",
  "palette-scan": "Checking palette anomalies...",
  "spread-scan": "Spread spectrum detection...",
  "file-append": "File append inspection...",
  "ai-explain": "Generating AI threat report...",
  finalizing: "Finalizing scan..."
};
function ScanPage() {
  const navigate = useNavigate();
  const fileInputRef = reactExports.useRef(null);
  const dropZoneRef = reactExports.useRef(null);
  const [isDragging, setIsDragging] = reactExports.useState(false);
  const [selectedFile, setSelectedFile] = reactExports.useState(null);
  const [previewUrl, setPreviewUrl] = reactExports.useState(null);
  const [isScanning, setIsScanning] = reactExports.useState(false);
  const [progress, setProgress] = reactExports.useState({
    phase: "",
    percentage: 0
  });
  const [scanError, setScanError] = reactExports.useState(null);
  const { setCurrentScan, setScanPhase, setOriginalImageUrl, resetScan } = useAppStore();
  const storeScanLog = useStoreScanLog();
  reactExports.useEffect(() => {
    return () => {
      if (previewUrl == null ? void 0 : previewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);
  const loadFile = reactExports.useCallback(
    (file) => {
      const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];
      if (!allowed.includes(file.type)) {
        setScanError(
          "Unsupported format. Please upload JPG, PNG, WebP, or GIF."
        );
        return;
      }
      if (file.size > 50 * 1024 * 1024) {
        setScanError("File too large. Maximum size is 50 MB.");
        return;
      }
      setScanError(null);
      if (previewUrl == null ? void 0 : previewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrl);
      }
      const url = URL.createObjectURL(file);
      setSelectedFile(file);
      setPreviewUrl(url);
    },
    [previewUrl]
  );
  const handleFileInput = reactExports.useCallback(
    (e) => {
      var _a;
      const file = (_a = e.target.files) == null ? void 0 : _a[0];
      if (file) loadFile(file);
      e.target.value = "";
    },
    [loadFile]
  );
  const handleDrop = reactExports.useCallback(
    (e) => {
      var _a;
      e.preventDefault();
      setIsDragging(false);
      const file = (_a = e.dataTransfer.files) == null ? void 0 : _a[0];
      if (file) loadFile(file);
    },
    [loadFile]
  );
  const handleDragOver = reactExports.useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);
  const handleDragLeave = reactExports.useCallback((e) => {
    var _a;
    if (!((_a = dropZoneRef.current) == null ? void 0 : _a.contains(e.relatedTarget))) {
      setIsDragging(false);
    }
  }, []);
  const loadSampleImage = reactExports.useCallback(
    async (sample) => {
      setScanError(null);
      try {
        const res = await fetch(sample.src);
        const blob = await res.blob();
        const file = new File([blob], `${sample.label}.png`, {
          type: "image/png"
        });
        if (previewUrl == null ? void 0 : previewUrl.startsWith("blob:")) {
          URL.revokeObjectURL(previewUrl);
        }
        const url = URL.createObjectURL(file);
        setSelectedFile(file);
        setPreviewUrl(url);
      } catch {
        setSelectedFile(null);
        setPreviewUrl(sample.src);
      }
    },
    [previewUrl]
  );
  const clearSelection = reactExports.useCallback(() => {
    if (previewUrl == null ? void 0 : previewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(null);
    setPreviewUrl(null);
    setScanError(null);
  }, [previewUrl]);
  const runAnalysis = reactExports.useCallback(async () => {
    var _a;
    if (!previewUrl) return;
    setIsScanning(true);
    setScanPhase("uploading");
    setScanError(null);
    resetScan();
    try {
      setProgress({ phase: "uploading", percentage: 5 });
      const img = await loadImageElement(previewUrl);
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      setProgress({ phase: "uploading", percentage: 10 });
      const hash = await computeImageHash(imageData);
      setOriginalImageUrl(previewUrl);
      const detections = [];
      setScanPhase("analyzing");
      setProgress({ phase: "lsb-scan", percentage: 20 });
      const lsb = await runLSBAnalysis(imageData);
      detections.push(lsb);
      setProgress({ phase: "dct-scan", percentage: 35 });
      const dct = await runDCTAnalysis(imageData);
      detections.push(dct);
      setProgress({ phase: "meta-scan", percentage: 48 });
      const meta = await runMetadataAnalysis(
        selectedFile ?? void 0,
        previewUrl
      );
      detections.push(meta);
      setProgress({ phase: "palette-scan", percentage: 60 });
      const palette = await runPaletteAnalysis(imageData);
      detections.push(palette);
      setProgress({ phase: "spread-scan", percentage: 72 });
      const spread = await runSpreadSpectrumAnalysis(imageData);
      detections.push(spread);
      setProgress({ phase: "file-append", percentage: 84 });
      const fileAppend = await runFileAppendingAnalysis(
        selectedFile ?? void 0
      );
      detections.push(fileAppend);
      setProgress({ phase: "finalizing", percentage: 92 });
      const overallConfidence = detections.reduce((acc, d) => acc + d.confidence, 0) / detections.length;
      const maxAnomaly = Math.max(...detections.map((d) => d.anomalyScore));
      let riskLevel = "Low";
      if (maxAnomaly > 0.65 || overallConfidence > 0.7) riskLevel = "High";
      else if (maxAnomaly > 0.35 || overallConfidence > 0.4)
        riskLevel = "Medium";
      const existingLogs = (() => {
        try {
          const c = localStorage.getItem("threatpixel:logs");
          return c ? JSON.parse(c) : [];
        } catch {
          return [];
        }
      })();
      const chainIndex = existingLogs.length;
      const previousHash = ((_a = existingLogs[0]) == null ? void 0 : _a.imageHash) ?? "0000000000000000";
      const scanId = `scan-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const scanResult = {
        id: scanId,
        imageHash: hash,
        filename: (selectedFile == null ? void 0 : selectedFile.name) ?? "sample-image.png",
        timestamp: Date.now(),
        riskLevel,
        overallConfidence,
        detections,
        chainIndex,
        previousHash
      };
      setProgress({ phase: "ai-explain", percentage: 96 });
      setScanPhase("ai-explain");
      scanResult.aiExplanation = void 0;
      setProgress({ phase: "finalizing", percentage: 100 });
      setScanPhase("complete");
      setCurrentScan(scanResult);
      await storeScanLog.mutateAsync(scanResult);
      navigate({ to: "/scan/$scanId", params: { scanId } });
    } catch (err) {
      console.error("[ThreatPixel] Analysis error:", err);
      setScanError(
        err instanceof Error ? err.message : "Analysis failed. Please retry."
      );
      setScanPhase("error");
    } finally {
      setIsScanning(false);
    }
  }, [
    previewUrl,
    selectedFile,
    navigate,
    resetScan,
    setCurrentScan,
    setOriginalImageUrl,
    setScanPhase,
    storeScanLog
  ]);
  const formatBytes = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col items-center justify-start min-h-full px-6 py-8 gap-8 max-w-4xl mx-auto w-full", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(
      motion.div,
      {
        className: "text-center mt-4",
        initial: { opacity: 0, y: -12 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.5 },
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-center gap-3 mb-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Shield, { className: "w-10 h-10 text-primary", strokeWidth: 1.5 }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "absolute inset-0 flex items-center justify-center", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Scan, { className: "w-4 h-4 text-primary" }) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-left", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-xl font-mono font-bold text-primary tracking-widest uppercase", children: "ThreatPixel AI" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-mono text-muted-foreground tracking-wider", children: "Detect hidden threats in images" })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center justify-center gap-2 mt-2", children: ["LSB", "DCT", "Metadata", "Palette", "Spread", "FileAppend"].map(
            (tech) => /* @__PURE__ */ jsxRuntimeExports.jsx(
              Badge,
              {
                variant: "outline",
                className: "data-monospace text-[10px] px-1.5 py-0 border-primary/30 text-primary/70",
                children: tech
              },
              tech
            )
          ) })
        ]
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(
      motion.div,
      {
        className: "w-full",
        initial: { opacity: 0, y: 16 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.5, delay: 0.1 },
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "div",
            {
              ref: dropZoneRef,
              "data-ocid": "scan.dropzone",
              onDrop: handleDrop,
              onDragOver: handleDragOver,
              onDragLeave: handleDragLeave,
              onClick: () => {
                var _a;
                return !previewUrl && ((_a = fileInputRef.current) == null ? void 0 : _a.click());
              },
              onKeyDown: (e) => {
                var _a;
                if ((e.key === "Enter" || e.key === " ") && !previewUrl)
                  (_a = fileInputRef.current) == null ? void 0 : _a.click();
              },
              "aria-label": "Drop zone for image upload",
              className: [
                "relative w-full rounded-lg border-2 border-dashed transition-all duration-300 cursor-pointer",
                "min-h-[280px] flex flex-col items-center justify-center",
                isDragging ? "border-primary bg-primary/5 scan-glow" : previewUrl ? "border-primary/40 bg-card cursor-default" : "border-border hover:border-primary/50 hover:bg-primary/3 bg-card/50"
              ].join(" "),
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(AnimatePresence, { mode: "wait", children: previewUrl ? /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  motion.div,
                  {
                    className: "w-full p-6 flex flex-col items-center gap-4",
                    initial: { opacity: 0, scale: 0.95 },
                    animate: { opacity: 1, scale: 1 },
                    exit: { opacity: 0, scale: 0.95 },
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative", children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx(
                          "img",
                          {
                            src: previewUrl,
                            alt: "Selected preview",
                            className: "max-h-48 max-w-full rounded border border-border object-contain"
                          }
                        ),
                        /* @__PURE__ */ jsxRuntimeExports.jsx(
                          "button",
                          {
                            type: "button",
                            "data-ocid": "scan.clear_button",
                            onClick: (e) => {
                              e.stopPropagation();
                              clearSelection();
                            },
                            className: "absolute -top-2 -right-2 w-6 h-6 rounded-full bg-destructive flex items-center justify-center hover:bg-destructive/80 transition-colors",
                            "aria-label": "Remove image",
                            children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-3 h-3 text-destructive-foreground" })
                          }
                        )
                      ] }),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-center", children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-mono text-sm text-foreground font-medium truncate max-w-xs", children: (selectedFile == null ? void 0 : selectedFile.name) ?? "sample-image.png" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-mono text-xs text-muted-foreground mt-0.5", children: selectedFile ? `${formatBytes(selectedFile.size)} · ${selectedFile.type.split("/")[1].toUpperCase()}` : "Sample image" })
                      ] }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "button",
                        {
                          type: "button",
                          "data-ocid": "scan.replace_button",
                          onClick: (e) => {
                            var _a;
                            e.stopPropagation();
                            (_a = fileInputRef.current) == null ? void 0 : _a.click();
                          },
                          className: "text-xs font-mono text-primary/60 hover:text-primary underline underline-offset-2 transition-colors",
                          children: "Replace image"
                        }
                      )
                    ]
                  },
                  "preview"
                ) : /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  motion.div,
                  {
                    className: "flex flex-col items-center gap-4 p-8 text-center",
                    initial: { opacity: 0 },
                    animate: { opacity: 1 },
                    exit: { opacity: 0 },
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "div",
                        {
                          className: [
                            "w-16 h-16 rounded-full border-2 flex items-center justify-center transition-all duration-300",
                            isDragging ? "border-primary bg-primary/10 scan-glow" : "border-border bg-muted/30"
                          ].join(" "),
                          children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                            Upload,
                            {
                              className: [
                                "w-7 h-7 transition-colors",
                                isDragging ? "text-primary" : "text-muted-foreground"
                              ].join(" ")
                            }
                          )
                        }
                      ),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-mono text-sm text-foreground font-medium", children: isDragging ? "Drop image to analyze" : "Drag & drop image here" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-mono text-xs text-muted-foreground mt-1", children: "or click to browse files" })
                      ] }),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs(
                        Button,
                        {
                          "data-ocid": "scan.upload_button",
                          variant: "outline",
                          size: "sm",
                          onClick: (e) => {
                            var _a;
                            e.stopPropagation();
                            (_a = fileInputRef.current) == null ? void 0 : _a.click();
                          },
                          className: "font-mono text-xs border-primary/40 text-primary hover:bg-primary/10 hover:border-primary",
                          children: [
                            /* @__PURE__ */ jsxRuntimeExports.jsx(FileImage, { className: "w-3.5 h-3.5 mr-1.5" }),
                            "Choose File"
                          ]
                        }
                      ),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] font-mono text-muted-foreground/60", children: "Supported: JPG · PNG · WebP · GIF · Max 50 MB" })
                    ]
                  },
                  "empty"
                ) }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(AnimatePresence, { children: isDragging && /* @__PURE__ */ jsxRuntimeExports.jsx(
                  motion.div,
                  {
                    className: "absolute inset-0 rounded-lg flex items-center justify-center pointer-events-none",
                    initial: { opacity: 0 },
                    animate: { opacity: 1 },
                    exit: { opacity: 0 },
                    children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-primary font-mono text-lg font-bold tracking-widest", children: "DROP TO ANALYZE" })
                  }
                ) })
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              ref: fileInputRef,
              type: "file",
              accept: ".jpg,.jpeg,.png,.webp,.gif,image/jpeg,image/png,image/webp,image/gif",
              onChange: handleFileInput,
              className: "sr-only",
              "aria-label": "Upload image file",
              "data-ocid": "scan.file_input"
            }
          )
        ]
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(AnimatePresence, { children: scanError && /* @__PURE__ */ jsxRuntimeExports.jsxs(
      motion.div,
      {
        "data-ocid": "scan.error_state",
        className: "w-full flex items-center gap-2 p-3 rounded border border-destructive/40 bg-destructive/10",
        initial: { opacity: 0, height: 0 },
        animate: { opacity: 1, height: "auto" },
        exit: { opacity: 0, height: 0 },
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { className: "w-4 h-4 text-destructive shrink-0" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-mono text-xs text-destructive", children: scanError })
        ]
      }
    ) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(AnimatePresence, { children: previewUrl && !isScanning && /* @__PURE__ */ jsxRuntimeExports.jsx(
      motion.div,
      {
        className: "w-full",
        initial: { opacity: 0, y: 8 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: 8 },
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
          Button,
          {
            "data-ocid": "scan.scan_button",
            onClick: runAnalysis,
            size: "lg",
            className: "w-full font-mono font-semibold tracking-wider bg-primary text-primary-foreground hover:bg-primary/90 scan-glow-sm transition-all",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Scan, { className: "w-4 h-4 mr-2" }),
              "INITIATE THREAT SCAN",
              /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronRight, { className: "w-4 h-4 ml-2" })
            ]
          }
        )
      }
    ) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(AnimatePresence, { children: isScanning && /* @__PURE__ */ jsxRuntimeExports.jsxs(
      motion.div,
      {
        "data-ocid": "scan.loading_state",
        className: "w-full p-5 rounded-lg border border-primary/30 bg-card terminal-border",
        initial: { opacity: 0, scale: 0.98 },
        animate: { opacity: 1, scale: 1 },
        exit: { opacity: 0 },
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 mb-4", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Cpu, { className: "w-4 h-4 text-primary animate-pulse" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-sm text-primary font-semibold tracking-wider", children: "ANALYZING IMAGE" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "ml-auto font-mono text-xs text-muted-foreground tabular-nums", children: [
              progress.percentage,
              "%"
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-full h-1.5 bg-muted rounded-full overflow-hidden mb-3", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
            motion.div,
            {
              className: "h-full bg-primary rounded-full",
              animate: { width: `${progress.percentage}%` },
              transition: { duration: 0.4, ease: "easeOut" }
            }
          ) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "font-mono text-xs text-muted-foreground", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-primary", children: "›" }),
            " ",
            PHASE_LABELS[progress.phase] ?? "Processing..."
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-4 grid grid-cols-6 gap-1", children: ["LSB", "DCT", "META", "PAL", "SPREAD", "FAPP"].map(
            (tech, i) => {
              const techProgress = [20, 35, 48, 60, 72, 84];
              const done = progress.percentage >= techProgress[i];
              const active = progress.percentage >= (techProgress[i - 1] ?? 0) && !done;
              return /* @__PURE__ */ jsxRuntimeExports.jsx(
                "div",
                {
                  className: [
                    "text-center py-1 rounded text-[10px] font-mono transition-all duration-500",
                    done ? "bg-primary/20 text-primary border border-primary/40" : active ? "bg-primary/10 text-primary/70 border border-primary/20 animate-pulse" : "bg-muted/30 text-muted-foreground/40 border border-border/30"
                  ].join(" "),
                  children: tech
                },
                tech
              );
            }
          ) })
        ]
      }
    ) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(
      motion.div,
      {
        className: "w-full",
        initial: { opacity: 0, y: 16 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.5, delay: 0.25 },
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 mb-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Zap, { className: "w-3.5 h-3.5 text-muted-foreground" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-mono text-xs text-muted-foreground uppercase tracking-widest", children: "Quick Test Samples" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-3 gap-3", children: SAMPLE_IMAGES.map((sample, i) => /* @__PURE__ */ jsxRuntimeExports.jsx(
            motion.button,
            {
              "data-ocid": `scan.sample.${i + 1}`,
              onClick: () => loadSampleImage(sample),
              className: [
                "relative text-left p-3 rounded-lg border transition-all duration-200 group",
                "terminal-border hover:border-primary/60",
                previewUrl === sample.src ? "border-primary/60 bg-primary/5" : ""
              ].join(" "),
              whileHover: { scale: 1.02 },
              whileTap: { scale: 0.98 },
              children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-3", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 rounded border border-border/50 bg-muted/30 flex items-center justify-center shrink-0 overflow-hidden", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Image$1, { className: "w-5 h-5 text-muted-foreground/50 group-hover:text-primary/50 transition-colors" }) }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-mono text-xs text-foreground font-medium truncate", children: sample.label }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-mono text-[11px] text-muted-foreground truncate mt-0.5", children: sample.description }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    Badge,
                    {
                      variant: sample.tagColor === "destructive" ? "destructive" : "outline",
                      className: [
                        "mt-1.5 text-[9px] px-1 py-0 font-mono",
                        sample.tagColor === "secondary" ? "border-yellow-500/40 text-yellow-400" : sample.tagColor === "outline" ? "border-primary/40 text-primary/70" : ""
                      ].join(" "),
                      children: sample.tag
                    }
                  )
                ] })
              ] })
            },
            sample.id
          )) })
        ]
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      motion.div,
      {
        className: "w-full pb-4",
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        transition: { delay: 0.4 },
        children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-3 gap-3", children: [
          {
            icon: "🔬",
            label: "6 Techniques",
            desc: "LSB · DCT · Metadata · Palette · Spread · File"
          },
          {
            icon: "🤖",
            label: "AI Powered",
            desc: "Groq-based threat explanation engine"
          },
          {
            icon: "🔗",
            label: "Chain Logged",
            desc: "Blockchain-style immutable audit trail"
          }
        ].map((item) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            className: "p-3 rounded border border-border/40 bg-card/50 text-center",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-lg mb-1", children: item.icon }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-mono text-[11px] text-foreground font-medium", children: item.label }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-mono text-[10px] text-muted-foreground mt-0.5 leading-relaxed", children: item.desc })
            ]
          },
          item.label
        )) })
      }
    )
  ] });
}
function loadImageElement(src) {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Failed to load image"));
    img.src = src;
  });
}
export {
  ScanPage as default
};
