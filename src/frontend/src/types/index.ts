// ─── Risk & Detection Types ───────────────────────────────────────────────────

export type RiskLevel = "Low" | "Medium" | "High";

export type DetectionTechnique =
  | "LSB"
  | "DCT"
  | "Metadata"
  | "PaletteBased"
  | "SpreadSpectrum"
  | "FileAppending";

export interface DetectionResult {
  technique: DetectionTechnique;
  confidence: number;
  anomalyScore: number;
  details: string;
  suspiciousRegions?: [number, number, number, number][];
}

// ─── Scan Types ───────────────────────────────────────────────────────────────

export interface ScanResult {
  id: string;
  imageHash: string;
  filename: string;
  timestamp: number;
  riskLevel: RiskLevel;
  overallConfidence: number;
  detections: DetectionResult[];
  aiExplanation?: string;
  previousHash: string;
  chainIndex: number;
  /** Canvas-generated data URLs from frontend analysis */
  heatmapDataUrl?: string;
  lsbLayerDataUrl?: string;
  extractedText?: string;
  imageDataUrl?: string;
}

// ─── Mitigation Types ────────────────────────────────────────────────────────

export type MitigationTechnique =
  | "LSBCleaning"
  | "MetadataRemoval"
  | "Recompression"
  | "NoiseInjection"
  | "Resize"
  | "AISmartCleaning";

export interface MitigationOption {
  id: MitigationTechnique;
  label: string;
  description: string;
  icon: string;
  severity: "fast" | "thorough" | "destructive";
}

// ─── App State Types ─────────────────────────────────────────────────────────

export type ScanPhase =
  | "idle"
  | "uploading"
  | "analyzing"
  | "ai-explain"
  | "complete"
  | "error";

export interface AppState {
  currentScan: ScanResult | null;
  scanPhase: ScanPhase;
  selectedMitigation: MitigationTechnique | null;
  scanHistory: ScanResult[];
  mitigatedImageUrl: string | null;
  originalImageUrl: string | null;
  error: string | null;
}

// ─── Backend Log Types ────────────────────────────────────────────────────────

export interface BackendScanLog {
  id: string;
  imageHash: string;
  filename: string;
  timestamp: bigint;
  riskLevel: { Low?: null; Medium?: null; High?: null };
  overallConfidence: number;
  detections: BackendDetectionResult[];
  aiExplanation: [] | [string];
  previousHash: string;
  chainIndex: bigint;
}

export interface BackendDetectionResult {
  technique: {
    LSB?: null;
    DCT?: null;
    Metadata?: null;
    PaletteBased?: null;
    SpreadSpectrum?: null;
    FileAppending?: null;
  };
  confidence: number;
  anomalyScore: number;
  details: string;
}

// ─── Canvas Analysis Types ────────────────────────────────────────────────────

export interface PixelData {
  r: number;
  g: number;
  b: number;
  a: number;
}

export interface AnalysisProgress {
  phase: string;
  percentage: number;
}

export const MITIGATION_OPTIONS: MitigationOption[] = [
  {
    id: "LSBCleaning",
    label: "LSB Bit Cleaning",
    description:
      "Rewrite least significant bits with noise to destroy hidden data",
    icon: "🔬",
    severity: "fast",
  },
  {
    id: "MetadataRemoval",
    label: "Metadata Removal",
    description: "Strip all EXIF and metadata from the image",
    icon: "🏷️",
    severity: "fast",
  },
  {
    id: "Recompression",
    label: "Image Recompression",
    description: "Re-encode as JPEG to break lossless steganography",
    icon: "🗜️",
    severity: "fast",
  },
  {
    id: "NoiseInjection",
    label: "Pixel Noise Injection",
    description: "Add calibrated noise to break hidden patterns",
    icon: "📡",
    severity: "thorough",
  },
  {
    id: "Resize",
    label: "Image Resizing",
    description: "Resize image to destroy spatial steganography",
    icon: "📐",
    severity: "thorough",
  },
  {
    id: "AISmartCleaning",
    label: "AI Smart Cleaning",
    description: "Modify only suspicious regions using AI-detected heatmap",
    icon: "🤖",
    severity: "destructive",
  },
];
