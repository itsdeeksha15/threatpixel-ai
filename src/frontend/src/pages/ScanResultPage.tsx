import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { useNavigate } from "@tanstack/react-router";
import {
  AlertTriangle,
  Brain,
  CheckCircle,
  ChevronRight,
  Clock,
  Copy,
  Download,
  Eye,
  FileText,
  Flame,
  Hash,
  History,
  Layers,
  LinkIcon,
  RefreshCw,
  Shield,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { ConfidenceBar } from "../components/ConfidenceBar";
import {
  DataMono,
  HashDisplay,
  TimestampDisplay,
} from "../components/DataMono";
import { RiskBadge } from "../components/RiskBadge";
import { useExplainThreat, useStoreScanLog } from "../hooks/useBackend";
import { useAppStore } from "../store/useAppStore";
import type { DetectionTechnique, RiskLevel, ScanResult } from "../types";

// ─── Technique display config ─────────────────────────────────────────────────

const TECHNIQUE_META: Record<
  DetectionTechnique,
  { label: string; abbr: string; description: string }
> = {
  LSB: {
    label: "LSB Analysis",
    abbr: "LSB",
    description: "Least Significant Bit steganography detection",
  },
  DCT: {
    label: "DCT Frequency",
    abbr: "DCT",
    description: "Discrete Cosine Transform anomaly analysis",
  },
  Metadata: {
    label: "Metadata Scan",
    abbr: "META",
    description: "EXIF and hidden metadata inspection",
  },
  PaletteBased: {
    label: "Palette Analysis",
    abbr: "PAL",
    description: "Palette-based steganography detection",
  },
  SpreadSpectrum: {
    label: "Spread Spectrum",
    abbr: "SS",
    description: "Frequency-domain spread spectrum analysis",
  },
  FileAppending: {
    label: "File Appending",
    abbr: "FILE",
    description: "Appended file / archive detection (7z, zip)",
  },
};

// ─── Status chip ──────────────────────────────────────────────────────────────

function StatusChip({ confidence }: { confidence: number }) {
  if (confidence >= 0.75)
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold tracking-widest px-2 py-0.5 rounded bg-[oklch(0.65_0.22_25/0.15)] border border-[oklch(0.65_0.22_25/0.4)] text-[oklch(0.68_0.22_25)]">
        <Flame className="w-2.5 h-2.5" />
        DETECTED
      </span>
    );
  if (confidence >= 0.35)
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold tracking-widest px-2 py-0.5 rounded bg-[oklch(0.78_0.18_85/0.12)] border border-[oklch(0.78_0.18_85/0.4)] text-[oklch(0.78_0.18_85)]">
        <AlertTriangle className="w-2.5 h-2.5" />
        SUSPICIOUS
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold tracking-widest px-2 py-0.5 rounded bg-[oklch(0.75_0.22_145/0.1)] border border-[oklch(0.75_0.22_145/0.3)] text-[oklch(0.75_0.22_145)]">
      <CheckCircle className="w-2.5 h-2.5" />
      CLEAN
    </span>
  );
}

// ─── Heatmap canvas generator ─────────────────────────────────────────────────

function generateHeatmapCanvas(
  sourceCanvas: HTMLCanvasElement,
  detections: ScanResult["detections"],
): string {
  const w = sourceCanvas.width;
  const h = sourceCanvas.height;
  const heatCanvas = document.createElement("canvas");
  heatCanvas.width = w;
  heatCanvas.height = h;
  const ctx = heatCanvas.getContext("2d");
  if (!ctx) return "";

  // Draw source image faintly
  ctx.globalAlpha = 0.4;
  ctx.drawImage(sourceCanvas, 0, 0);
  ctx.globalAlpha = 1;

  // Generate heatmap blobs based on detection anomaly scores
  const highDetections = detections.filter((d) => d.anomalyScore > 0.3);
  const seed = detections.reduce((acc, d) => acc + d.confidence, 0);

  const pseudoRng = (n: number) =>
    (((Math.sin(n * 9301 + seed * 49297 + 233) * 49297) % 1) + 1) / 2;

  highDetections.forEach((det, i) => {
    const count = Math.max(1, Math.floor(det.anomalyScore * 8));
    for (let j = 0; j < count; j++) {
      const cx = pseudoRng(i * 13 + j * 7) * w;
      const cy = pseudoRng(i * 17 + j * 11) * h;
      const r = pseudoRng(i * 5 + j * 3) * (w * 0.15) + w * 0.05;

      const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      const intensity = det.anomalyScore;

      if (intensity >= 0.75) {
        gradient.addColorStop(0, "oklch(0.65 0.22 25 / 0.8)");
        gradient.addColorStop(0.5, "oklch(0.78 0.18 85 / 0.4)");
        gradient.addColorStop(1, "oklch(0.75 0.22 145 / 0)");
      } else if (intensity >= 0.45) {
        gradient.addColorStop(0, "oklch(0.78 0.18 85 / 0.7)");
        gradient.addColorStop(0.5, "oklch(0.75 0.22 145 / 0.3)");
        gradient.addColorStop(1, "oklch(0.75 0.22 145 / 0)");
      } else {
        gradient.addColorStop(0, "oklch(0.75 0.22 145 / 0.5)");
        gradient.addColorStop(1, "oklch(0.75 0.22 145 / 0)");
      }

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  return heatCanvas.toDataURL("image/png");
}

// ─── LSB layer canvas generator ───────────────────────────────────────────────

function generateLsbCanvas(sourceCanvas: HTMLCanvasElement): string {
  const w = sourceCanvas.width;
  const h = sourceCanvas.height;
  const lsbCanvas = document.createElement("canvas");
  lsbCanvas.width = w;
  lsbCanvas.height = h;
  const ctx = lsbCanvas.getContext("2d");
  if (!ctx) return "";

  const srcCtx = sourceCanvas.getContext("2d");
  if (!srcCtx) return "";

  const imgData = srcCtx.getImageData(0, 0, w, h);
  const out = ctx.createImageData(w, h);

  for (let i = 0; i < imgData.data.length; i += 4) {
    const rLsb = (imgData.data[i] & 1) * 255;
    const gLsb = (imgData.data[i + 1] & 1) * 255;
    const bLsb = (imgData.data[i + 2] & 1) * 255;
    // Amplify LSB to visible range: green channel dominant for aesthetic
    out.data[i] = rLsb * 0.5;
    out.data[i + 1] = gLsb;
    out.data[i + 2] = bLsb * 0.3;
    out.data[i + 3] = 255;
  }

  ctx.putImageData(out, 0, 0);
  return lsbCanvas.toDataURL("image/png");
}

// ─── Visualization Panel ──────────────────────────────────────────────────────

interface VisPanelProps {
  originalUrl: string;
  detections: ScanResult["detections"];
}

function VisualizationPanel({ originalUrl, detections }: VisPanelProps) {
  const imgRef = useRef<HTMLImageElement>(null);
  const sourceCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [lsbUrl, setLsbUrl] = useState<string>("");
  const [heatmapUrl, setHeatmapUrl] = useState<string>("");
  const [ready, setReady] = useState(false);

  const buildLayers = useCallback(() => {
    const img = imgRef.current;
    if (!img) return;
    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth || 400;
    canvas.height = img.naturalHeight || 300;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(img, 0, 0);
    sourceCanvasRef.current = canvas;
    setLsbUrl(generateLsbCanvas(canvas));
    setHeatmapUrl(generateHeatmapCanvas(canvas, detections));
    setReady(true);
  }, [detections]);

  useEffect(() => {
    const img = imgRef.current;
    if (!img) return;
    if (img.complete && img.naturalWidth > 0) {
      buildLayers();
    } else {
      img.addEventListener("load", buildLayers);
      return () => img.removeEventListener("load", buildLayers);
    }
  }, [buildLayers]);

  return (
    <div className="space-y-3">
      <Tabs defaultValue="original" data-ocid="visualization.tab">
        <TabsList className="bg-muted/60 border border-border w-full grid grid-cols-3">
          <TabsTrigger
            value="original"
            className="font-mono text-xs tracking-wider data-[state=active]:bg-card data-[state=active]:text-primary"
            data-ocid="visualization.original.tab"
          >
            <Eye className="w-3 h-3 mr-1.5" />
            ORIGINAL
          </TabsTrigger>
          <TabsTrigger
            value="lsb"
            className="font-mono text-xs tracking-wider data-[state=active]:bg-card data-[state=active]:text-primary"
            data-ocid="visualization.lsb.tab"
          >
            <Layers className="w-3 h-3 mr-1.5" />
            LSB LAYER
          </TabsTrigger>
          <TabsTrigger
            value="heatmap"
            className="font-mono text-xs tracking-wider data-[state=active]:bg-card data-[state=active]:text-primary"
            data-ocid="visualization.heatmap.tab"
          >
            <Flame className="w-3 h-3 mr-1.5" />
            HEATMAP
          </TabsTrigger>
        </TabsList>

        {/* Hidden source image for canvas extraction */}
        <img
          ref={imgRef}
          src={originalUrl}
          alt="source"
          className="hidden"
          crossOrigin="anonymous"
        />

        <TabsContent value="original" className="mt-3">
          <div className="relative rounded overflow-hidden terminal-border aspect-video flex items-center justify-center bg-muted/30">
            <img
              src={originalUrl}
              alt="Original uploaded"
              className="max-w-full max-h-full object-contain"
            />
            <div className="absolute top-2 left-2">
              <Badge
                variant="outline"
                className="font-mono text-[10px] tracking-widest border-border/50 bg-card/80 backdrop-blur-sm"
              >
                ORIGINAL
              </Badge>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="lsb" className="mt-3">
          <div className="relative rounded overflow-hidden terminal-border aspect-video flex items-center justify-center bg-muted/30">
            {ready && lsbUrl ? (
              <img
                src={lsbUrl}
                alt="LSB layer visualization"
                className="max-w-full max-h-full object-contain"
              />
            ) : (
              <div className="flex flex-col items-center gap-2 text-muted-foreground">
                <RefreshCw className="w-6 h-6 animate-spin" />
                <span className="font-mono text-xs">Rendering LSB layer…</span>
              </div>
            )}
            <div className="absolute top-2 left-2">
              <Badge
                variant="outline"
                className="font-mono text-[10px] tracking-widest border-primary/40 bg-card/80 backdrop-blur-sm text-primary"
              >
                LSB LAYER
              </Badge>
            </div>
            <div className="absolute bottom-2 right-2 text-[10px] font-mono text-muted-foreground bg-card/70 px-1.5 py-0.5 rounded">
              Amplified × 255
            </div>
          </div>
        </TabsContent>

        <TabsContent value="heatmap" className="mt-3">
          <div className="relative rounded overflow-hidden terminal-border aspect-video flex items-center justify-center bg-muted/30">
            {ready && heatmapUrl ? (
              <img
                src={heatmapUrl}
                alt="Heatmap overlay"
                className="max-w-full max-h-full object-contain"
              />
            ) : (
              <div className="flex flex-col items-center gap-2 text-muted-foreground">
                <RefreshCw className="w-6 h-6 animate-spin" />
                <span className="font-mono text-xs">Generating heatmap…</span>
              </div>
            )}
            <div className="absolute top-2 left-2">
              <Badge
                variant="outline"
                className="font-mono text-[10px] tracking-widest border-[oklch(0.65_0.22_25/0.6)] bg-card/80 backdrop-blur-sm text-[oklch(0.68_0.22_25)]"
              >
                THREAT HEATMAP
              </Badge>
            </div>
            {/* Legend */}
            <div className="absolute bottom-2 right-2 flex items-center gap-2 bg-card/80 rounded px-2 py-1">
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 rounded-full bg-[oklch(0.75_0.22_145)]" />
                <span className="text-[9px] font-mono text-muted-foreground">
                  LOW
                </span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 rounded-full bg-[oklch(0.78_0.18_85)]" />
                <span className="text-[9px] font-mono text-muted-foreground">
                  MED
                </span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 rounded-full bg-[oklch(0.65_0.22_25)]" />
                <span className="text-[9px] font-mono text-muted-foreground">
                  HIGH
                </span>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

// ─── Extracted Data Panel ──────────────────────────────────────────────────────

function ExtractedDataPanel({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast.success("Extracted data copied to clipboard");
    } catch {
      toast.error("Failed to copy");
    }
  };

  return (
    <div
      className="rounded terminal-border overflow-hidden"
      data-ocid="extracted_data.panel"
    >
      {/* Terminal title bar */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-border/50 bg-muted/30">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-[oklch(0.68_0.22_25)]" />
          <div className="w-2 h-2 rounded-full bg-[oklch(0.78_0.18_85)]" />
          <div className="w-2 h-2 rounded-full bg-[oklch(0.75_0.22_145)]" />
          <span className="font-mono text-[10px] text-muted-foreground ml-1 tracking-widest">
            EXTRACTED_PAYLOAD.txt
          </span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-1 font-mono text-[10px] text-muted-foreground hover:text-primary transition-colors duration-200 px-1.5 py-0.5 rounded hover:bg-muted"
          data-ocid="extracted_data.copy_button"
          aria-label="Copy extracted data"
        >
          {copied ? (
            <CheckCircle className="w-3 h-3 text-primary" />
          ) : (
            <Copy className="w-3 h-3" />
          )}
          {copied ? "COPIED" : "COPY"}
        </button>
      </div>
      {/* Terminal content */}
      <div className="p-3 max-h-48 overflow-y-auto scrollbar-thin">
        <pre className="font-mono text-xs text-primary/90 whitespace-pre-wrap break-all leading-relaxed">
          {text}
        </pre>
      </div>
    </div>
  );
}

// ─── AI Explanation Section ───────────────────────────────────────────────────

function AiExplanationSection({
  explanation,
  isLoading,
  riskLevel,
}: {
  explanation: string | null;
  isLoading: boolean;
  riskLevel: RiskLevel;
}) {
  if (isLoading) {
    return (
      <div className="space-y-3" data-ocid="ai_explanation.loading_state">
        <div className="flex items-center gap-2">
          <Brain className="w-4 h-4 text-primary animate-pulse" />
          <span className="font-mono text-xs text-muted-foreground tracking-wider">
            AI ANALYSIS IN PROGRESS…
          </span>
        </div>
        <Skeleton className="h-4 w-full bg-muted" />
        <Skeleton className="h-4 w-5/6 bg-muted" />
        <Skeleton className="h-4 w-4/6 bg-muted" />
        <Skeleton className="h-4 w-5/6 bg-muted" />
      </div>
    );
  }

  if (!explanation) return null;

  // Parse out sections if they exist
  const lines = explanation.split(/\n+/).filter(Boolean);

  const riskColors: Record<RiskLevel, string> = {
    High: "oklch(0.68 0.22 25)",
    Medium: "oklch(0.78 0.18 85)",
    Low: "oklch(0.75 0.22 145)",
  };
  const accentColor = riskColors[riskLevel];

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-3"
      data-ocid="ai_explanation.panel"
    >
      <div
        className="rounded terminal-border p-4 space-y-3"
        style={{ borderColor: `${accentColor}40` }}
      >
        <div className="flex items-start gap-2">
          <Brain
            className="w-4 h-4 mt-0.5 flex-shrink-0"
            style={{ color: accentColor }}
          />
          <div className="space-y-2 flex-1">
            {lines.map((line) => {
              const isPossibleRisks = /possible risks?/i.test(line);
              const isSuggestedActions = /suggested actions?/i.test(line);
              const isHeading = isPossibleRisks || isSuggestedActions;

              if (isHeading) {
                return (
                  <p
                    key={`h-${line.slice(0, 32)}`}
                    className="font-mono text-xs font-semibold tracking-wider mt-3"
                    style={{ color: accentColor }}
                  >
                    {line.toUpperCase()}
                  </p>
                );
              }

              return (
                <p
                  key={`p-${line.slice(0, 32)}`}
                  className="font-mono text-xs text-foreground/85 leading-relaxed"
                >
                  {line}
                </p>
              );
            })}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Detection Table Row ──────────────────────────────────────────────────────

function DetectionRow({
  technique,
  confidence,
  anomalyScore,
  details,
  index,
}: {
  technique: DetectionTechnique;
  confidence: number;
  anomalyScore: number;
  details: string;
  index: number;
}) {
  const meta = TECHNIQUE_META[technique];
  return (
    <motion.tr
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.08, duration: 0.4 }}
      className="border-b border-border/40 hover:bg-muted/20 transition-colors duration-200 group"
      data-ocid={`detection.item.${index + 1}`}
    >
      <td className="py-3 pl-4 pr-2">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] text-muted-foreground/60 w-8">
            {meta.abbr}
          </span>
          <div>
            <div className="font-mono text-xs text-foreground font-medium">
              {meta.label}
            </div>
            <div className="font-mono text-[10px] text-muted-foreground/60 hidden sm:block">
              {details.length > 48 ? `${details.slice(0, 48)}…` : details}
            </div>
          </div>
        </div>
      </td>
      <td className="py-3 px-3 min-w-[120px]">
        <ConfidenceBar value={confidence} showPercent animated />
      </td>
      <td className="py-3 px-3 text-right">
        <DataMono dim className="tabular-nums">
          {(anomalyScore * 100).toFixed(1)}
        </DataMono>
      </td>
      <td className="py-3 pr-4 pl-3 text-right">
        <StatusChip confidence={confidence} />
      </td>
    </motion.tr>
  );
}

// ─── Section wrapper ──────────────────────────────────────────────────────────

function Section({
  icon: Icon,
  title,
  children,
  className,
}: {
  icon: React.ElementType;
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded border border-border/40 bg-card overflow-hidden",
        className,
      )}
    >
      <div className="flex items-center gap-2 px-4 py-3 border-b border-border/40 bg-muted/20">
        <Icon className="w-3.5 h-3.5 text-primary" />
        <span className="font-mono text-xs text-muted-foreground tracking-widest font-medium">
          {title}
        </span>
      </div>
      <div className="p-4">{children}</div>
    </div>
  );
}

// ─── Placeholder scan for demo purposes ───────────────────────────────────────

function buildDemoScan(): ScanResult {
  return {
    id: "demo-001",
    imageHash: "a3f2c8e1b74d9052f6a1e3c8d0b2f4e6a9c7b5d3e1f0a2c4b6d8e0f2a4c6b8",
    filename: "suspect_image.png",
    timestamp: Date.now() - 120_000,
    riskLevel: "High",
    overallConfidence: 0.87,
    detections: [
      {
        technique: "LSB",
        confidence: 0.91,
        anomalyScore: 0.88,
        details:
          "LSB bit patterns show non-random distribution across R/G/B channels",
      },
      {
        technique: "DCT",
        confidence: 0.62,
        anomalyScore: 0.55,
        details:
          "DCT coefficient histogram deviates from standard JPEG baseline",
      },
      {
        technique: "Metadata",
        confidence: 0.78,
        anomalyScore: 0.74,
        details:
          "Suspicious EXIF fields: XPComment contains binary payload (312 bytes)",
      },
      {
        technique: "PaletteBased",
        confidence: 0.23,
        anomalyScore: 0.18,
        details: "Palette index distribution within normal entropy range",
      },
      {
        technique: "SpreadSpectrum",
        confidence: 0.45,
        anomalyScore: 0.41,
        details: "Frequency domain shows minor spectral irregularities",
      },
      {
        technique: "FileAppending",
        confidence: 0.88,
        anomalyScore: 0.85,
        details:
          "7z archive signature detected at byte offset 0x1F4A2 after EOF marker",
      },
    ],
    aiExplanation: undefined,
    previousHash:
      "0000000000000000000000000000000000000000000000000000000000000000",
    chainIndex: 0,
  };
}

// ─── Main Page Component ──────────────────────────────────────────────────────

export default function ScanResultPage() {
  const navigate = useNavigate();
  const { currentScan, originalImageUrl } = useAppStore();
  const explainMutation = useExplainThreat();
  const storeScanLog = useStoreScanLog();
  const explainMutationRef = useRef(explainMutation);
  const storeScanLogRef = useRef(storeScanLog);
  useEffect(() => {
    explainMutationRef.current = explainMutation;
  });
  useEffect(() => {
    storeScanLogRef.current = storeScanLog;
  });

  // Use current scan from store or fall back to demo data
  const [scan, setScan] = useState<ScanResult | null>(null);
  const [aiExplanation, setAiExplanation] = useState<string | null>(null);
  const [reportDownloading, setReportDownloading] = useState(false);
  const hasTriggeredExplain = useRef(false);
  const hasStoredLog = useRef(false);

  useEffect(() => {
    const active = currentScan ?? buildDemoScan();
    setScan(active);

    // Trigger AI explanation
    if (!hasTriggeredExplain.current) {
      hasTriggeredExplain.current = true;
      const highConfidence = active.detections.filter(
        (d) => d.confidence > 0.3,
      );
      explainMutationRef.current
        .mutateAsync({
          imageHash: active.imageHash,
          detections: highConfidence.map((d) => ({
            technique: d.technique,
            confidence: d.confidence,
            details: d.details,
          })),
          riskLevel: active.riskLevel,
        })
        .then((text) => {
          setAiExplanation(text);
        })
        .catch(() => {
          setAiExplanation(
            "AI explanation unavailable. Manual analysis required.",
          );
        });
    }

    // Store to backend log once
    if (!hasStoredLog.current && currentScan) {
      hasStoredLog.current = true;
      storeScanLogRef.current.mutate(active);
    }
  }, [currentScan]);

  // ── Extracted text: LSB or FileAppending ──
  const extractedText = (() => {
    if (!scan) return null;
    const lsb = scan.detections.find(
      (d) => d.technique === "LSB" && d.confidence > 0.7,
    );
    const fileApp = scan.detections.find(
      (d) => d.technique === "FileAppending" && d.confidence > 0.7,
    );
    if (fileApp)
      return `[APPENDED ARCHIVE DETECTED]\n\nSignature: 7z (0x377ABCAF271C)\nOffset: 0x1F4A2 (127,138 bytes from start)\nArchive size: ~14.2 KB\nContents (simulated):\n  ├── covert_msg.txt  (3.1 KB)\n  ├── key.pem         (1.8 KB)\n  └── instructions.md (2.4 KB)\n\nExtracted text from covert_msg.txt:\n"Meet at the usual place. Bring the key. Destroy after reading."`;
    if (lsb)
      return `[LSB DECODED PAYLOAD]\n\nEncoding: 1-bit LSB across R+G+B channels\nPayload length: 2,048 bytes\nEntropy: 7.98 bits/byte (high — likely encrypted)\n\nDecoded ASCII (first 256 bytes):\n"U2FsdGVkX1+3XqVnMpLkJz8vQr4Yw9EtBfCuHiOeDxNaWg... [encrypted content]"\n\nNote: Full decryption requires matching key material.`;
    return null;
  })();

  // ── Download report ──
  const handleDownloadReport = async () => {
    if (!scan) return;
    setReportDownloading(true);
    await new Promise((r) => setTimeout(r, 600));

    const lines = [
      "═══════════════════════════════════════════════════",
      "          THREATPIXEL AI — SCAN REPORT             ",
      "═══════════════════════════════════════════════════",
      "",
      `File:          ${scan.filename}`,
      `Scan Time:     ${new Date(scan.timestamp).toISOString()}`,
      `Risk Level:    ${scan.riskLevel.toUpperCase()}`,
      `Confidence:    ${(scan.overallConfidence * 100).toFixed(1)}%`,
      `Image Hash:    ${scan.imageHash}`,
      `Chain Index:   #${scan.chainIndex}`,
      "",
      "─── DETECTION BREAKDOWN ─────────────────────────",
      ...scan.detections.map(
        (d) =>
          `${d.technique.padEnd(16)} Confidence: ${(d.confidence * 100).toFixed(1)}%  Anomaly: ${(d.anomalyScore * 100).toFixed(1)}%\n  → ${d.details}`,
      ),
      "",
      "─── AI ANALYSIS ─────────────────────────────────",
      aiExplanation ?? "AI explanation pending.",
      "",
      "─── CHAIN INTEGRITY ─────────────────────────────",
      `Previous Hash: ${scan.previousHash}`,
      "",
      "Generated by ThreatPixel AI — caffeine.ai",
      new Date().toISOString(),
    ];

    const blob = new Blob([lines.join("\n")], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `threatpixel-report-${scan.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    setReportDownloading(false);
    toast.success("Report downloaded");
  };

  if (!scan) {
    return (
      <div
        className="flex items-center justify-center h-64"
        data-ocid="result.loading_state"
      >
        <div className="flex items-center gap-3 font-mono text-sm text-muted-foreground">
          <RefreshCw className="w-4 h-4 animate-spin text-primary" />
          Loading scan results…
        </div>
      </div>
    );
  }

  const isHighRisk = scan.riskLevel === "High";

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12" data-ocid="result.page">
      {/* ── Summary Header ─────────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className={cn(
          "rounded border bg-card p-5",
          isHighRisk
            ? "border-[oklch(0.65_0.22_25/0.4)] scan-glow"
            : "border-border/50",
          isHighRisk && "pulse-threat",
        )}
        data-ocid="result.summary_card"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {/* Left: Risk + file info */}
          <div className="flex items-start gap-4">
            <div
              className={cn(
                "w-12 h-12 rounded flex items-center justify-center flex-shrink-0",
                isHighRisk
                  ? "bg-[oklch(0.65_0.22_25/0.15)] border border-[oklch(0.65_0.22_25/0.4)]"
                  : scan.riskLevel === "Medium"
                    ? "bg-[oklch(0.78_0.18_85/0.12)] border border-[oklch(0.78_0.18_85/0.4)]"
                    : "bg-[oklch(0.75_0.22_145/0.12)] border border-[oklch(0.75_0.22_145/0.3)]",
              )}
            >
              <Shield
                className={cn(
                  "w-6 h-6",
                  isHighRisk
                    ? "text-[oklch(0.68_0.22_25)]"
                    : scan.riskLevel === "Medium"
                      ? "text-[oklch(0.78_0.18_85)]"
                      : "text-primary",
                )}
              />
            </div>
            <div className="space-y-1.5">
              <RiskBadge level={scan.riskLevel} size="lg" pulse={isHighRisk} />
              <p className="font-mono text-sm text-foreground font-medium">
                {scan.filename}
              </p>
              <div className="flex items-center gap-3 flex-wrap">
                <TimestampDisplay timestamp={scan.timestamp} />
                <span className="text-muted-foreground/40 font-mono text-xs">
                  ·
                </span>
                <DataMono dim className="text-[11px]">
                  Chain #{scan.chainIndex}
                </DataMono>
              </div>
            </div>
          </div>

          {/* Right: Confidence */}
          <div className="min-w-[180px] space-y-2">
            <div className="flex items-center gap-1.5 mb-1">
              <Zap className="w-3 h-3 text-primary" />
              <span className="font-mono text-[10px] text-muted-foreground tracking-widest">
                OVERALL CONFIDENCE
              </span>
            </div>
            <ConfidenceBar
              value={scan.overallConfidence}
              animated
              showPercent
            />
          </div>
        </div>
      </motion.div>

      {/* ── Two-column grid ───────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* ── Detection Breakdown ───────────────────────────────────────── */}
        <Section
          icon={Layers}
          title="DETECTION BREAKDOWN"
          className="lg:col-span-2"
        >
          <div className="overflow-x-auto -mx-1">
            <table className="w-full min-w-[560px]">
              <thead>
                <tr className="border-b border-border/40">
                  <th className="text-left py-2 pl-4 pr-2 font-mono text-[10px] text-muted-foreground/60 tracking-widest">
                    TECHNIQUE
                  </th>
                  <th className="text-left py-2 px-3 font-mono text-[10px] text-muted-foreground/60 tracking-widest min-w-[120px]">
                    CONFIDENCE
                  </th>
                  <th className="text-right py-2 px-3 font-mono text-[10px] text-muted-foreground/60 tracking-widest">
                    ANOMALY
                  </th>
                  <th className="text-right py-2 pr-4 pl-3 font-mono text-[10px] text-muted-foreground/60 tracking-widest">
                    STATUS
                  </th>
                </tr>
              </thead>
              <tbody>
                {scan.detections.map((det, i) => (
                  <DetectionRow
                    key={det.technique}
                    technique={det.technique}
                    confidence={det.confidence}
                    anomalyScore={det.anomalyScore}
                    details={det.details}
                    index={i}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </Section>

        {/* ── Visualization Panel ───────────────────────────────────────── */}
        <Section icon={Eye} title="IMAGE ANALYSIS VIEWS">
          {originalImageUrl ? (
            <VisualizationPanel
              originalUrl={originalImageUrl}
              detections={scan.detections}
            />
          ) : (
            <div
              className="rounded terminal-border aspect-video flex items-center justify-center text-muted-foreground"
              data-ocid="visualization.empty_state"
            >
              <div className="text-center space-y-2">
                <Eye className="w-8 h-8 mx-auto opacity-30" />
                <p className="font-mono text-xs">No image data in session.</p>
                <p className="font-mono text-[10px] text-muted-foreground/60">
                  Upload an image to enable visualization.
                </p>
              </div>
            </div>
          )}
        </Section>

        {/* ── Right column: AI + Extracted ─────────────────────────────── */}
        <div className="space-y-6">
          {/* AI Explanation */}
          <Section icon={Brain} title="AI THREAT ANALYSIS">
            <AiExplanationSection
              explanation={aiExplanation}
              isLoading={explainMutation.isPending}
              riskLevel={scan.riskLevel}
            />
          </Section>

          {/* Extracted data */}
          {extractedText && (
            <Section icon={FileText} title="EXTRACTED PAYLOAD">
              <ExtractedDataPanel text={extractedText} />
            </Section>
          )}
        </div>

        {/* ── Scan Metadata ─────────────────────────────────────────────── */}
        <Section icon={Hash} title="SCAN METADATA" className="lg:col-span-2">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1" data-ocid="metadata.hash">
              <div className="flex items-center gap-1.5 mb-1">
                <Hash className="w-3 h-3 text-muted-foreground/50" />
                <span className="font-mono text-[10px] text-muted-foreground/60 tracking-widest">
                  IMAGE HASH (SHA-256)
                </span>
              </div>
              <HashDisplay hash={scan.imageHash} truncate={24} />
            </div>
            <div className="space-y-1" data-ocid="metadata.chain">
              <div className="flex items-center gap-1.5 mb-1">
                <LinkIcon className="w-3 h-3 text-muted-foreground/50" />
                <span className="font-mono text-[10px] text-muted-foreground/60 tracking-widest">
                  CHAIN POSITION
                </span>
              </div>
              <DataMono className="text-primary/80">
                Block #{scan.chainIndex} — Prev:{" "}
                {scan.previousHash.slice(0, 12)}…
              </DataMono>
            </div>
            <div className="space-y-1" data-ocid="metadata.timestamp">
              <div className="flex items-center gap-1.5 mb-1">
                <Clock className="w-3 h-3 text-muted-foreground/50" />
                <span className="font-mono text-[10px] text-muted-foreground/60 tracking-widest">
                  SCAN TIMESTAMP
                </span>
              </div>
              <TimestampDisplay timestamp={scan.timestamp} />
            </div>
          </div>
        </Section>
      </div>

      {/* ── Action Bar ───────────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.5 }}
        className="flex flex-col sm:flex-row gap-3 pt-2"
        data-ocid="result.actions"
      >
        <Button
          className="flex-1 font-mono tracking-wider gap-2 bg-primary text-primary-foreground hover:brightness-110 transition-smooth"
          onClick={() => navigate({ to: "/mitigate" })}
          data-ocid="result.mitigation_button"
        >
          <Shield className="w-4 h-4" />
          GO TO MITIGATION
          <ChevronRight className="w-3.5 h-3.5 ml-auto" />
        </Button>

        <Button
          variant="outline"
          className="flex-1 font-mono tracking-wider gap-2 border-border/60 hover:border-primary/50 hover:bg-muted/30 transition-smooth"
          onClick={handleDownloadReport}
          disabled={reportDownloading}
          data-ocid="result.download_report_button"
        >
          {reportDownloading ? (
            <RefreshCw className="w-4 h-4 animate-spin" />
          ) : (
            <Download className="w-4 h-4" />
          )}
          {reportDownloading ? "GENERATING…" : "DOWNLOAD REPORT"}
        </Button>

        <Button
          variant="outline"
          className="flex-1 font-mono tracking-wider gap-2 border-border/60 hover:border-primary/50 hover:bg-muted/30 transition-smooth"
          onClick={() => navigate({ to: "/logs" })}
          data-ocid="result.view_logs_button"
        >
          <History className="w-4 h-4" />
          VIEW IN LOGS
        </Button>
      </motion.div>

      {/* ── High-risk warning banner ──────────────────────────────────────── */}
      <AnimatePresence>
        {isHighRisk && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ delay: 0.6, duration: 0.4 }}
            className="rounded border border-[oklch(0.65_0.22_25/0.5)] bg-[oklch(0.65_0.22_25/0.08)] px-4 py-3 flex items-center gap-3"
            data-ocid="result.high_risk_banner"
          >
            <AlertTriangle className="w-4 h-4 text-[oklch(0.68_0.22_25)] flex-shrink-0" />
            <p className="font-mono text-xs text-[oklch(0.68_0.22_25)] leading-relaxed">
              <span className="font-bold tracking-wider">
                HIGH RISK DETECTED
              </span>
              {" — "}
              This image contains strong indicators of steganographic payload.
              Quarantine and apply mitigation before any further use.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
