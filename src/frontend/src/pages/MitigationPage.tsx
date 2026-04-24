import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Cpu,
  Download,
  FileImage,
  Layers,
  Maximize2,
  PlusCircle,
  RotateCcw,
  Shield,
  Tag,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useState } from "react";
import { toast } from "sonner";
import { RiskBadge } from "../components/RiskBadge";
import { useStoreMitigation } from "../hooks/useBackend";
import {
  type MitigationProgress,
  type MitigationResult,
  formatBytes,
  runMitigation,
} from "../lib/mitigation";
import { useAppStore } from "../store/useAppStore";
import {
  MITIGATION_OPTIONS,
  type MitigationOption,
  type MitigationTechnique,
  type ScanResult,
} from "../types";

// ─── Icon map ─────────────────────────────────────────────────────────────────

const ICONS: Record<MitigationTechnique, React.ReactNode> = {
  LSBCleaning: <Layers className="w-5 h-5" />,
  MetadataRemoval: <Tag className="w-5 h-5" />,
  Recompression: <FileImage className="w-5 h-5" />,
  NoiseInjection: <Zap className="w-5 h-5" />,
  Resize: <Maximize2 className="w-5 h-5" />,
  AISmartCleaning: <Cpu className="w-5 h-5" />,
};

const SEVERITY_BADGE: Record<
  MitigationOption["severity"],
  { label: string; class: string }
> = {
  fast: {
    label: "FAST",
    class:
      "bg-[oklch(0.75_0.22_145/0.12)] border border-[oklch(0.75_0.22_145/0.4)] text-[oklch(0.75_0.22_145)]",
  },
  thorough: {
    label: "THOROUGH",
    class:
      "bg-[oklch(0.78_0.18_85/0.12)] border border-[oklch(0.78_0.18_85/0.4)] text-[oklch(0.78_0.18_85)]",
  },
  destructive: {
    label: "AGGRESSIVE",
    class:
      "bg-[oklch(0.65_0.22_25/0.15)] border border-[oklch(0.65_0.22_25/0.5)] text-[oklch(0.68_0.22_25)]",
  },
};

const RISK_REDUCTION: Record<MitigationTechnique, string> = {
  LSBCleaning: "~85%",
  MetadataRemoval: "~40%",
  Recompression: "~75%",
  NoiseInjection: "~70%",
  Resize: "~80%",
  AISmartCleaning: "~95%",
};

// ─── Technique Card ───────────────────────────────────────────────────────────

interface TechniqueCardProps {
  option: MitigationOption;
  isSelected: boolean;
  isApplied: boolean;
  onSelect: () => void;
}

function TechniqueCard({
  option,
  isSelected,
  isApplied,
  onSelect,
}: TechniqueCardProps) {
  const sev = SEVERITY_BADGE[option.severity];
  return (
    <motion.button
      type="button"
      layout
      whileHover={{ scale: 1.01 }}
      transition={{ duration: 0.15 }}
      data-ocid={`mitigation.technique.${option.id.toLowerCase()}`}
      className={`relative w-full text-left cursor-pointer rounded-lg p-4 transition-smooth ${
        isApplied
          ? "terminal-border opacity-50"
          : isSelected
            ? "border border-primary/70 bg-primary/[0.07] scan-glow-sm"
            : "terminal-border hover:border-primary/50"
      }`}
      onClick={onSelect}
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && onSelect()}
      aria-pressed={isSelected}
    >
      {isApplied && (
        <div className="absolute top-2 right-2">
          <CheckCircle2 className="w-4 h-4 text-[oklch(0.75_0.22_145)]" />
        </div>
      )}

      <div className="flex items-start gap-3">
        <div
          className={`p-2 rounded-md flex-shrink-0 ${
            isSelected
              ? "bg-primary/20 text-primary"
              : "bg-muted text-muted-foreground"
          }`}
        >
          {ICONS[option.id]}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className="font-mono text-sm font-semibold text-foreground truncate">
              {option.label}
            </span>
            <span
              className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded tracking-widest ${sev.class}`}
            >
              {sev.label}
            </span>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            {option.description}
          </p>
          <div className="mt-2 flex items-center gap-1.5">
            <Shield className="w-3 h-3 text-[oklch(0.75_0.22_145)]" />
            <span className="text-[10px] font-mono text-[oklch(0.75_0.22_145)]">
              Risk reduction: {RISK_REDUCTION[option.id]}
            </span>
          </div>
        </div>
      </div>
    </motion.button>
  );
}

// ─── Stats Row ────────────────────────────────────────────────────────────────

function StatItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest">
        {label}
      </span>
      <span className="font-mono text-sm text-foreground">{value}</span>
    </div>
  );
}

// ─── Before/After Comparison ──────────────────────────────────────────────────

interface ComparisonProps {
  originalUrl: string;
  securedUrl: string;
  result: MitigationResult;
  appliedChain: MitigationTechnique[];
}

function BeforeAfterComparison({
  originalUrl,
  securedUrl,
  result,
  appliedChain,
}: ComparisonProps) {
  const sizeDelta = result.newSize - result.originalSize;
  const sizeDeltaStr =
    sizeDelta > 0
      ? `+${formatBytes(sizeDelta)}`
      : `-${formatBytes(Math.abs(sizeDelta))}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      data-ocid="mitigation.comparison.panel"
      className="space-y-4"
    >
      {/* Header */}
      <div className="flex items-center gap-2">
        <CheckCircle2 className="w-5 h-5 text-[oklch(0.75_0.22_145)]" />
        <h3 className="font-mono text-sm font-semibold text-foreground uppercase tracking-widest">
          Before / After Comparison
        </h3>
      </div>

      {/* Image Panels */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Original */}
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-[9px] font-mono font-bold tracking-widest px-2 py-0.5 rounded bg-[oklch(0.65_0.22_25/0.15)] border border-[oklch(0.65_0.22_25/0.4)] text-[oklch(0.68_0.22_25)]">
              ORIGINAL
            </span>
          </div>
          <div className="rounded-lg overflow-hidden border border-border/50 bg-muted/20">
            <img
              src={originalUrl}
              alt="Original before mitigation"
              className="w-full h-auto object-contain max-h-64"
            />
          </div>
          <p className="text-[10px] font-mono text-muted-foreground">
            {formatBytes(result.originalSize)}
          </p>
        </div>

        {/* Secured */}
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-[9px] font-mono font-bold tracking-widest px-2 py-0.5 rounded bg-[oklch(0.75_0.22_145/0.12)] border border-[oklch(0.75_0.22_145/0.4)] text-[oklch(0.75_0.22_145)]">
              SECURED
            </span>
          </div>
          <div className="rounded-lg overflow-hidden border border-[oklch(0.75_0.22_145/0.3)] bg-muted/20 scan-glow-sm">
            <img
              src={securedUrl}
              alt="Secured after mitigation"
              className="w-full h-auto object-contain max-h-64"
            />
          </div>
          <p className="text-[10px] font-mono text-muted-foreground">
            {formatBytes(result.newSize)}{" "}
            <span
              className={
                sizeDelta <= 0
                  ? "text-[oklch(0.75_0.22_145)]"
                  : "text-muted-foreground"
              }
            >
              ({sizeDeltaStr})
            </span>
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-lg bg-muted/20 border border-border/50">
        <StatItem
          label="Original Size"
          value={formatBytes(result.originalSize)}
        />
        <StatItem label="Secured Size" value={formatBytes(result.newSize)} />
        <StatItem
          label="Pixels Modified"
          value={
            result.pixelsModified > 0
              ? result.pixelsModified.toLocaleString()
              : "0 (metadata only)"
          }
        />
        <StatItem
          label="Est. Data Removed"
          value={
            result.estimatedDataRemoved > 0
              ? formatBytes(result.estimatedDataRemoved)
              : "Full strip"
          }
        />
      </div>

      {/* Applied chain */}
      {appliedChain.length > 1 && (
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest">
            Applied chain:
          </span>
          {appliedChain.map((t) => (
            <span
              key={t}
              className="text-[9px] font-mono px-2 py-0.5 rounded bg-primary/10 border border-primary/30 text-primary"
            >
              {MITIGATION_OPTIONS.find((o) => o.id === t)?.label ?? t}
            </span>
          ))}
        </div>
      )}
    </motion.div>
  );
}

// ─── Empty State ──────────────────────────────────────────────────────────────

function NoScanState() {
  return (
    <div
      data-ocid="mitigation.empty_state"
      className="flex flex-col items-center justify-center py-20 gap-4 text-center"
    >
      <AlertTriangle className="w-10 h-10 text-muted-foreground/40" />
      <div>
        <p className="font-mono text-sm text-muted-foreground">
          No scan data available
        </p>
        <p className="font-mono text-xs text-muted-foreground/60 mt-1">
          Run a scan first to enable mitigation
        </p>
      </div>
      <Button
        variant="outline"
        size="sm"
        data-ocid="mitigation.go_scan_button"
        onClick={() => {
          window.location.href = "/";
        }}
      >
        Go to Scanner
      </Button>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function MitigationPage() {
  const {
    currentScan,
    originalImageUrl,
    mitigatedImageUrl,
    setMitigatedImageUrl,
  } = useAppStore();

  const storeMitigation = useStoreMitigation();

  const [selectedTechnique, setSelectedTechnique] =
    useState<MitigationTechnique | null>(null);
  const [progress, setProgress] = useState<MitigationProgress | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [result, setResult] = useState<MitigationResult | null>(null);
  const [appliedChain, setAppliedChain] = useState<MitigationTechnique[]>([]);

  // Source for next mitigation: latest secured image, or original
  const activeImageUrl = mitigatedImageUrl ?? originalImageUrl;

  const handleSecure = useCallback(async () => {
    if (!selectedTechnique || !activeImageUrl || !currentScan) return;
    setIsRunning(true);
    setResult(null);

    try {
      const mitigationResult = await runMitigation(
        selectedTechnique,
        activeImageUrl,
        currentScan,
        (p) => setProgress(p),
      );

      setResult(mitigationResult);
      setMitigatedImageUrl(mitigationResult.dataUrl);
      setAppliedChain((prev) => [...prev, selectedTechnique]);

      await storeMitigation.mutateAsync({
        scanId: currentScan.id,
        technique: selectedTechnique,
        success: true,
      });

      toast.success("Image secured successfully", {
        description: `${MITIGATION_OPTIONS.find((o) => o.id === selectedTechnique)?.label} applied`,
      });
    } catch (err) {
      toast.error("Mitigation failed", {
        description: err instanceof Error ? err.message : "Unknown error",
      });
      await storeMitigation.mutateAsync({
        scanId: currentScan?.id ?? "",
        technique: selectedTechnique,
        success: false,
      });
    } finally {
      setIsRunning(false);
      setProgress(null);
    }
  }, [
    selectedTechnique,
    activeImageUrl,
    currentScan,
    setMitigatedImageUrl,
    storeMitigation,
  ]);

  const handleDownload = useCallback(() => {
    const url = mitigatedImageUrl;
    if (!url) return;
    const filename = currentScan?.filename
      ? `secured_${currentScan.filename.replace(/\.[^/.]+$/, "")}.png`
      : "secured_image.png";
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    toast.success("Download started", { description: filename });
  }, [mitigatedImageUrl, currentScan]);

  const handleReset = useCallback(() => {
    setResult(null);
    setAppliedChain([]);
    setMitigatedImageUrl(null);
    setSelectedTechnique(null);
  }, [setMitigatedImageUrl]);

  if (!currentScan || !originalImageUrl) {
    return <NoScanState />;
  }

  const securedUrl = mitigatedImageUrl ?? originalImageUrl;
  const canApplyMore = !!mitigatedImageUrl && !isRunning;

  return (
    <div className="space-y-6 pb-12">
      {/* Header Row */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
        data-ocid="mitigation.header"
      >
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-primary" />
            <span className="font-mono text-xs text-muted-foreground uppercase tracking-widest">
              Threat Mitigation
            </span>
          </div>
          <p className="font-mono text-xs text-muted-foreground/70 truncate max-w-xs">
            {currentScan.filename}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <RiskBadge level={currentScan.riskLevel} size="sm" />
          <span className="font-mono text-xs text-muted-foreground">
            {(currentScan.overallConfidence * 100).toFixed(0)}% confidence
          </span>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* ── LEFT: Technique Selection ──────────────────────────────────────── */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-mono text-xs text-muted-foreground uppercase tracking-widest">
              Select Technique
            </h2>
            {appliedChain.length > 0 && (
              <Badge
                variant="outline"
                className="font-mono text-[10px] text-primary border-primary/40"
              >
                {appliedChain.length} applied
              </Badge>
            )}
          </div>

          <div className="space-y-2" data-ocid="mitigation.technique_list">
            {MITIGATION_OPTIONS.map((opt, i) => (
              <motion.div
                key={opt.id}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.06 }}
              >
                <TechniqueCard
                  option={opt}
                  isSelected={selectedTechnique === opt.id}
                  isApplied={appliedChain.includes(opt.id)}
                  onSelect={() =>
                    setSelectedTechnique((prev) =>
                      prev === opt.id ? null : opt.id,
                    )
                  }
                />
              </motion.div>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="space-y-2 pt-2">
            <Button
              className="w-full font-mono text-xs tracking-widest"
              size="lg"
              disabled={!selectedTechnique || isRunning}
              onClick={handleSecure}
              data-ocid="mitigation.secure_button"
            >
              {isRunning ? (
                <>
                  <span className="w-2 h-2 rounded-full bg-primary-foreground animate-pulse mr-2" />
                  {progress?.label ?? "Processing…"}
                </>
              ) : (
                <>
                  <Shield className="w-4 h-4 mr-2" />
                  Secure Image
                  <ChevronRight className="w-4 h-4 ml-1" />
                </>
              )}
            </Button>

            {canApplyMore && (
              <Button
                variant="outline"
                className="w-full font-mono text-xs tracking-widest"
                size="sm"
                onClick={() => setSelectedTechnique(null)}
                data-ocid="mitigation.chain_button"
              >
                <PlusCircle className="w-3.5 h-3.5 mr-2" />
                Apply Another Technique
              </Button>
            )}

            {mitigatedImageUrl && (
              <>
                <Button
                  variant="outline"
                  className="w-full font-mono text-xs tracking-widest border-primary/40 text-primary hover:bg-primary/10"
                  size="sm"
                  onClick={handleDownload}
                  data-ocid="mitigation.download_button"
                >
                  <Download className="w-3.5 h-3.5 mr-2" />
                  Download Secured Image
                </Button>
                <Button
                  variant="ghost"
                  className="w-full font-mono text-xs tracking-widest text-muted-foreground"
                  size="sm"
                  onClick={handleReset}
                  data-ocid="mitigation.reset_button"
                >
                  <RotateCcw className="w-3.5 h-3.5 mr-2" />
                  Reset to Original
                </Button>
              </>
            )}
          </div>
        </div>

        {/* ── RIGHT: Preview + Results ───────────────────────────────────────── */}
        <div className="lg:col-span-3 space-y-4">
          {/* Progress Bar */}
          <AnimatePresence>
            {isRunning && progress && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                data-ocid="mitigation.loading_state"
                className="p-4 rounded-lg terminal-border space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-muted-foreground">
                    {progress.label}
                  </span>
                  <span className="font-mono text-xs text-primary">
                    {progress.percentage}%
                  </span>
                </div>
                <Progress
                  value={progress.percentage}
                  className="h-1.5 bg-muted"
                />
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                  <span className="font-mono text-[10px] text-muted-foreground tracking-wider">
                    PROCESSING PIXELS…
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Live image preview */}
          {!result && (
            <motion.div
              layout
              className="space-y-2"
              data-ocid="mitigation.preview_panel"
            >
              <span className="font-mono text-[10px] text-muted-foreground uppercase tracking-widest">
                {mitigatedImageUrl ? "Current Secured Image" : "Original Image"}
              </span>
              <div className="rounded-lg overflow-hidden border border-border/50 bg-muted/10">
                <img
                  src={securedUrl}
                  alt="Preview"
                  className="w-full h-auto object-contain max-h-80"
                />
              </div>
              {mitigatedImageUrl && (
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[oklch(0.75_0.22_145)]" />
                  <span className="font-mono text-[10px] text-[oklch(0.75_0.22_145)]">
                    {appliedChain.length} technique
                    {appliedChain.length !== 1 ? "s" : ""} applied
                  </span>
                </div>
              )}
            </motion.div>
          )}

          {/* Before / After comparison */}
          <AnimatePresence>
            {result && originalImageUrl && (
              <BeforeAfterComparison
                originalUrl={originalImageUrl}
                securedUrl={result.dataUrl}
                result={result}
                appliedChain={appliedChain}
              />
            )}
          </AnimatePresence>

          {/* Technique Detail Panel */}
          <AnimatePresence>
            {selectedTechnique && !isRunning && (
              <motion.div
                key={selectedTechnique}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="p-4 rounded-lg bg-primary/[0.05] border border-primary/20 space-y-3"
                data-ocid="mitigation.technique_detail"
              >
                <div className="flex items-center gap-2">
                  <div className="text-primary">{ICONS[selectedTechnique]}</div>
                  <span className="font-mono text-sm font-semibold text-foreground">
                    {
                      MITIGATION_OPTIONS.find((o) => o.id === selectedTechnique)
                        ?.label
                    }
                  </span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {getTechniqueDetail(selectedTechnique)}
                </p>
                <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                  <div className="space-y-0.5">
                    <span className="text-[9px] text-muted-foreground uppercase tracking-widest block">
                      Risk Reduction
                    </span>
                    <span className="text-[oklch(0.75_0.22_145)]">
                      {RISK_REDUCTION[selectedTechnique]}
                    </span>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[9px] text-muted-foreground uppercase tracking-widest block">
                      Mode
                    </span>
                    <span className="text-foreground capitalize">
                      {MITIGATION_OPTIONS.find(
                        (o) => o.id === selectedTechnique,
                      )?.severity ?? "—"}
                    </span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

// ─── Detail text per technique ────────────────────────────────────────────────

function getTechniqueDetail(technique: MitigationTechnique): string {
  const details: Record<MitigationTechnique, string> = {
    LSBCleaning:
      "Applies a bitmask (0xFC) to every R, G, B channel value, zeroing bits 0 and 1. This destroys any data hidden in the 2 least significant bits — the most common LSB steganography channel — while causing imperceptible visual change (max ±3 per channel).",
    MetadataRemoval:
      "Redraws the image pixel-by-pixel onto a new canvas and exports as PNG. This process inherently strips all EXIF metadata, XMP tags, ICC profiles, and any non-pixel data that may contain hidden information or tracking payloads.",
    Recompression:
      "Re-encodes the image as JPEG at quality 0.85. JPEG's lossy DCT compression fundamentally alters pixel values and destroys the exact pixel arrangements required for most steganographic schemes, including LSB, palette-based, and spatial domain techniques.",
    NoiseInjection:
      "Adds uniform random noise in the range ±3 to each R, G, B pixel channel independently. This disrupts statistical patterns used to encode hidden data while keeping visual fidelity high — the human eye cannot distinguish ±3 value changes per channel.",
    Resize:
      "Scales the image to 50% of original dimensions using bilinear interpolation, then scales back to original size. The averaging performed during downscaling permanently destroys spatial steganographic patterns, LSB data, and spread-spectrum encodings.",
    AISmartCleaning:
      "Uses the threat heatmap from the AI analysis to identify suspicious pixel regions. Aggressive cleaning (5-bit mask + ±10 noise) is applied only to hot zones while clean regions are left untouched, maximizing steganography removal while minimizing visual impact on safe areas.",
  };
  return details[technique];
}
