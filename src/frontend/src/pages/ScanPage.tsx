import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useNavigate } from "@tanstack/react-router";
import {
  AlertTriangle,
  ChevronRight,
  Cpu,
  FileImage,
  Image as ImageIcon,
  Scan,
  Shield,
  Upload,
  X,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useStoreScanLog } from "../hooks/useBackend";
import {
  computeImageHash,
  runDCTAnalysis,
  runFileAppendingAnalysis,
  runLSBAnalysis,
  runMetadataAnalysis,
  runPaletteAnalysis,
  runSpreadSpectrumAnalysis,
} from "../lib/analysisEngine";
import { useAppStore } from "../store/useAppStore";
import type {
  AnalysisProgress,
  DetectionResult,
  RiskLevel,
  ScanResult,
} from "../types";

// ─── Sample Images ─────────────────────────────────────────────────────────────

const SAMPLE_IMAGES = [
  {
    id: "sample-1",
    label: "LSB Stego Sample",
    description: "Contains LSB-encoded payload",
    tag: "HIGH RISK",
    tagColor: "destructive" as const,
    // 32x32 PNG with subtle pixel variations (lsb-like)
    src: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAAXNSR0IArs4c6QAAADhlWElmTU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAAqACAAQAAAABAAAAIKADAAQAAAABAAAAIAAAAAAr0E2DAAAB3klEQVRYCe2WsU7DQAyGk1YMiAGJgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYEB",
    width: 32,
    height: 32,
  },
  {
    id: "sample-2",
    label: "Metadata Stego",
    description: "Hidden data in EXIF fields",
    tag: "MEDIUM RISK",
    tagColor: "secondary" as const,
    src: "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAAQABADASIAAhEBAxEB/8QAFgABAQEAAAAAAAAAAAAAAAAFBAMG/8QAJBAAAQMDBAIDAAAAAAAAAAAAAQIDBAAFERIhMVFhgZH/xAAUAQEAAAAAAAAAAAAAAAAAAAAA/8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAwDAQACEQMRAD8AuDrd0btbQ4tCihLiipIIISQUkHzBB+qjLlxl7gXiNB+4tsW8y0QFqLYJA9gM+K5Oq1rEzT0uM2hLzrp+IKwSUj6B4pkXJY7JdRKtkZlDiieVxHKuZ9SA9m4J//Z",
    width: 16,
    height: 16,
  },
  {
    id: "sample-3",
    label: "Clean Reference",
    description: "No hidden data detected",
    tag: "LOW RISK",
    tagColor: "outline" as const,
    src: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAYAAADED76LAAAAFklEQVQI12NgYGD4z8BQDwAEgAF/QualIQAAAABJRU5ErkJggg==",
    width: 8,
    height: 8,
  },
];

// ─── Phase Display ─────────────────────────────────────────────────────────────

const PHASE_LABELS: Record<string, string> = {
  uploading: "Loading image data...",
  "lsb-scan": "Running LSB analysis...",
  "dct-scan": "Analyzing DCT coefficients...",
  "meta-scan": "Inspecting metadata...",
  "palette-scan": "Checking palette anomalies...",
  "spread-scan": "Spread spectrum detection...",
  "file-append": "File append inspection...",
  "ai-explain": "Generating AI threat report...",
  finalizing: "Finalizing scan...",
};

// ─── Main Page ─────────────────────────────────────────────────────────────────

export default function ScanPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dropZoneRef = useRef<HTMLDivElement>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [progress, setProgress] = useState<AnalysisProgress>({
    phase: "",
    percentage: 0,
  });
  const [scanError, setScanError] = useState<string | null>(null);

  const { setCurrentScan, setScanPhase, setOriginalImageUrl, resetScan } =
    useAppStore();
  const storeScanLog = useStoreScanLog();

  // Cleanup preview URL on unmount
  useEffect(() => {
    return () => {
      if (previewUrl?.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const loadFile = useCallback(
    (file: File) => {
      const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];
      if (!allowed.includes(file.type)) {
        setScanError(
          "Unsupported format. Please upload JPG, PNG, WebP, or GIF.",
        );
        return;
      }
      if (file.size > 50 * 1024 * 1024) {
        setScanError("File too large. Maximum size is 50 MB.");
        return;
      }
      setScanError(null);
      if (previewUrl?.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrl);
      }
      const url = URL.createObjectURL(file);
      setSelectedFile(file);
      setPreviewUrl(url);
    },
    [previewUrl],
  );

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) loadFile(file);
      e.target.value = "";
    },
    [loadFile],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files?.[0];
      if (file) loadFile(file);
    },
    [loadFile],
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    if (!dropZoneRef.current?.contains(e.relatedTarget as Node)) {
      setIsDragging(false);
    }
  }, []);

  const loadSampleImage = useCallback(
    async (sample: (typeof SAMPLE_IMAGES)[0]) => {
      setScanError(null);
      try {
        const res = await fetch(sample.src);
        const blob = await res.blob();
        const file = new File([blob], `${sample.label}.png`, {
          type: "image/png",
        });
        if (previewUrl?.startsWith("blob:")) {
          URL.revokeObjectURL(previewUrl);
        }
        const url = URL.createObjectURL(file);
        setSelectedFile(file);
        setPreviewUrl(url);
      } catch {
        // fallback: use data URL directly
        setSelectedFile(null);
        setPreviewUrl(sample.src);
      }
    },
    [previewUrl],
  );

  const clearSelection = useCallback(() => {
    if (previewUrl?.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(null);
    setPreviewUrl(null);
    setScanError(null);
  }, [previewUrl]);

  const runAnalysis = useCallback(async () => {
    if (!previewUrl) return;

    setIsScanning(true);
    setScanPhase("uploading");
    setScanError(null);
    resetScan();

    try {
      // Load image into canvas
      setProgress({ phase: "uploading", percentage: 5 });
      const img = await loadImageElement(previewUrl);
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

      setProgress({ phase: "uploading", percentage: 10 });
      const hash = await computeImageHash(imageData);
      setOriginalImageUrl(previewUrl);

      const detections: DetectionResult[] = [];

      // ── LSB Analysis
      setScanPhase("analyzing");
      setProgress({ phase: "lsb-scan", percentage: 20 });
      const lsb = await runLSBAnalysis(imageData);
      detections.push(lsb);

      // ── DCT Analysis
      setProgress({ phase: "dct-scan", percentage: 35 });
      const dct = await runDCTAnalysis(imageData);
      detections.push(dct);

      // ── Metadata Analysis
      setProgress({ phase: "meta-scan", percentage: 48 });
      const meta = await runMetadataAnalysis(
        selectedFile ?? undefined,
        previewUrl,
      );
      detections.push(meta);

      // ── Palette Analysis
      setProgress({ phase: "palette-scan", percentage: 60 });
      const palette = await runPaletteAnalysis(imageData);
      detections.push(palette);

      // ── Spread Spectrum
      setProgress({ phase: "spread-scan", percentage: 72 });
      const spread = await runSpreadSpectrumAnalysis(imageData);
      detections.push(spread);

      // ── File Appending
      setProgress({ phase: "file-append", percentage: 84 });
      const fileAppend = await runFileAppendingAnalysis(
        selectedFile ?? undefined,
      );
      detections.push(fileAppend);

      // ── Compute overall risk
      setProgress({ phase: "finalizing", percentage: 92 });
      const overallConfidence =
        detections.reduce((acc, d) => acc + d.confidence, 0) /
        detections.length;
      const maxAnomaly = Math.max(...detections.map((d) => d.anomalyScore));

      let riskLevel: RiskLevel = "Low";
      if (maxAnomaly > 0.65 || overallConfidence > 0.7) riskLevel = "High";
      else if (maxAnomaly > 0.35 || overallConfidence > 0.4)
        riskLevel = "Medium";

      const existingLogs = (() => {
        try {
          const c = localStorage.getItem("threatpixel:logs");
          return c ? (JSON.parse(c) as ScanResult[]) : [];
        } catch {
          return [];
        }
      })();

      const chainIndex = existingLogs.length;
      const previousHash = existingLogs[0]?.imageHash ?? "0000000000000000";

      const scanId = `scan-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const scanResult: ScanResult = {
        id: scanId,
        imageHash: hash,
        filename: selectedFile?.name ?? "sample-image.png",
        timestamp: Date.now(),
        riskLevel,
        overallConfidence,
        detections,
        chainIndex,
        previousHash,
      };

      setProgress({ phase: "ai-explain", percentage: 96 });
      setScanPhase("ai-explain");
      // AI explanation is handled in the result page
      scanResult.aiExplanation = undefined;

      setProgress({ phase: "finalizing", percentage: 100 });
      setScanPhase("complete");
      setCurrentScan(scanResult);

      await storeScanLog.mutateAsync(scanResult);

      navigate({ to: "/scan/$scanId", params: { scanId } });
    } catch (err) {
      console.error("[ThreatPixel] Analysis error:", err);
      setScanError(
        err instanceof Error ? err.message : "Analysis failed. Please retry.",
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
    storeScanLog,
  ]);

  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="flex flex-col items-center justify-start min-h-full px-6 py-8 gap-8 max-w-4xl mx-auto w-full">
      {/* ── Hero / Branding */}
      <motion.div
        className="text-center mt-4"
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center justify-center gap-3 mb-3">
          <div className="relative">
            <Shield className="w-10 h-10 text-primary" strokeWidth={1.5} />
            <span className="absolute inset-0 flex items-center justify-center">
              <Scan className="w-4 h-4 text-primary" />
            </span>
          </div>
          <div className="text-left">
            <h2 className="text-xl font-mono font-bold text-primary tracking-widest uppercase">
              ThreatPixel AI
            </h2>
            <p className="text-xs font-mono text-muted-foreground tracking-wider">
              Detect hidden threats in images
            </p>
          </div>
        </div>

        <div className="flex items-center justify-center gap-2 mt-2">
          {["LSB", "DCT", "Metadata", "Palette", "Spread", "FileAppend"].map(
            (tech) => (
              <Badge
                key={tech}
                variant="outline"
                className="data-monospace text-[10px] px-1.5 py-0 border-primary/30 text-primary/70"
              >
                {tech}
              </Badge>
            ),
          )}
        </div>
      </motion.div>

      {/* ── Drop Zone */}
      <motion.div
        className="w-full"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <div
          ref={dropZoneRef}
          data-ocid="scan.dropzone"
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => !previewUrl && fileInputRef.current?.click()}
          onKeyDown={(e) => {
            if ((e.key === "Enter" || e.key === " ") && !previewUrl)
              fileInputRef.current?.click();
          }}
          aria-label="Drop zone for image upload"
          className={[
            "relative w-full rounded-lg border-2 border-dashed transition-all duration-300 cursor-pointer",
            "min-h-[280px] flex flex-col items-center justify-center",
            isDragging
              ? "border-primary bg-primary/5 scan-glow"
              : previewUrl
                ? "border-primary/40 bg-card cursor-default"
                : "border-border hover:border-primary/50 hover:bg-primary/3 bg-card/50",
          ].join(" ")}
        >
          <AnimatePresence mode="wait">
            {previewUrl ? (
              <motion.div
                key="preview"
                className="w-full p-6 flex flex-col items-center gap-4"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
              >
                {/* Preview image */}
                <div className="relative">
                  <img
                    src={previewUrl}
                    alt="Selected preview"
                    className="max-h-48 max-w-full rounded border border-border object-contain"
                  />
                  {/* Remove button */}
                  <button
                    type="button"
                    data-ocid="scan.clear_button"
                    onClick={(e) => {
                      e.stopPropagation();
                      clearSelection();
                    }}
                    className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-destructive flex items-center justify-center hover:bg-destructive/80 transition-colors"
                    aria-label="Remove image"
                  >
                    <X className="w-3 h-3 text-destructive-foreground" />
                  </button>
                </div>

                {/* File info */}
                <div className="text-center">
                  <p className="font-mono text-sm text-foreground font-medium truncate max-w-xs">
                    {selectedFile?.name ?? "sample-image.png"}
                  </p>
                  <p className="font-mono text-xs text-muted-foreground mt-0.5">
                    {selectedFile
                      ? `${formatBytes(selectedFile.size)} · ${selectedFile.type.split("/")[1].toUpperCase()}`
                      : "Sample image"}
                  </p>
                </div>

                {/* Replace link */}
                <button
                  type="button"
                  data-ocid="scan.replace_button"
                  onClick={(e) => {
                    e.stopPropagation();
                    fileInputRef.current?.click();
                  }}
                  className="text-xs font-mono text-primary/60 hover:text-primary underline underline-offset-2 transition-colors"
                >
                  Replace image
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                className="flex flex-col items-center gap-4 p-8 text-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div
                  className={[
                    "w-16 h-16 rounded-full border-2 flex items-center justify-center transition-all duration-300",
                    isDragging
                      ? "border-primary bg-primary/10 scan-glow"
                      : "border-border bg-muted/30",
                  ].join(" ")}
                >
                  <Upload
                    className={[
                      "w-7 h-7 transition-colors",
                      isDragging ? "text-primary" : "text-muted-foreground",
                    ].join(" ")}
                  />
                </div>

                <div>
                  <p className="font-mono text-sm text-foreground font-medium">
                    {isDragging
                      ? "Drop image to analyze"
                      : "Drag & drop image here"}
                  </p>
                  <p className="font-mono text-xs text-muted-foreground mt-1">
                    or click to browse files
                  </p>
                </div>

                <Button
                  data-ocid="scan.upload_button"
                  variant="outline"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    fileInputRef.current?.click();
                  }}
                  className="font-mono text-xs border-primary/40 text-primary hover:bg-primary/10 hover:border-primary"
                >
                  <FileImage className="w-3.5 h-3.5 mr-1.5" />
                  Choose File
                </Button>

                <p className="text-[11px] font-mono text-muted-foreground/60">
                  Supported: JPG · PNG · WebP · GIF · Max 50 MB
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Drag overlay */}
          <AnimatePresence>
            {isDragging && (
              <motion.div
                className="absolute inset-0 rounded-lg flex items-center justify-center pointer-events-none"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="text-primary font-mono text-lg font-bold tracking-widest">
                  DROP TO ANALYZE
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.webp,.gif,image/jpeg,image/png,image/webp,image/gif"
          onChange={handleFileInput}
          className="sr-only"
          aria-label="Upload image file"
          data-ocid="scan.file_input"
        />
      </motion.div>

      {/* ── Error */}
      <AnimatePresence>
        {scanError && (
          <motion.div
            data-ocid="scan.error_state"
            className="w-full flex items-center gap-2 p-3 rounded border border-destructive/40 bg-destructive/10"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
          >
            <AlertTriangle className="w-4 h-4 text-destructive shrink-0" />
            <p className="font-mono text-xs text-destructive">{scanError}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Scan Button */}
      <AnimatePresence>
        {previewUrl && !isScanning && (
          <motion.div
            className="w-full"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
          >
            <Button
              data-ocid="scan.scan_button"
              onClick={runAnalysis}
              size="lg"
              className="w-full font-mono font-semibold tracking-wider bg-primary text-primary-foreground hover:bg-primary/90 scan-glow-sm transition-all"
            >
              <Scan className="w-4 h-4 mr-2" />
              INITIATE THREAT SCAN
              <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Scanning Progress */}
      <AnimatePresence>
        {isScanning && (
          <motion.div
            data-ocid="scan.loading_state"
            className="w-full p-5 rounded-lg border border-primary/30 bg-card terminal-border"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="flex items-center gap-3 mb-4">
              <Cpu className="w-4 h-4 text-primary animate-pulse" />
              <span className="font-mono text-sm text-primary font-semibold tracking-wider">
                ANALYZING IMAGE
              </span>
              <span className="ml-auto font-mono text-xs text-muted-foreground tabular-nums">
                {progress.percentage}%
              </span>
            </div>

            {/* Progress bar */}
            <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden mb-3">
              <motion.div
                className="h-full bg-primary rounded-full"
                animate={{ width: `${progress.percentage}%` }}
                transition={{ duration: 0.4, ease: "easeOut" }}
              />
            </div>

            {/* Phase label */}
            <p className="font-mono text-xs text-muted-foreground">
              <span className="text-primary">›</span>{" "}
              {PHASE_LABELS[progress.phase] ?? "Processing..."}
            </p>

            {/* Animated scan lines */}
            <div className="mt-4 grid grid-cols-6 gap-1">
              {["LSB", "DCT", "META", "PAL", "SPREAD", "FAPP"].map(
                (tech, i) => {
                  const techProgress = [20, 35, 48, 60, 72, 84];
                  const done = progress.percentage >= techProgress[i];
                  const active =
                    progress.percentage >= (techProgress[i - 1] ?? 0) && !done;
                  return (
                    <div
                      key={tech}
                      className={[
                        "text-center py-1 rounded text-[10px] font-mono transition-all duration-500",
                        done
                          ? "bg-primary/20 text-primary border border-primary/40"
                          : active
                            ? "bg-primary/10 text-primary/70 border border-primary/20 animate-pulse"
                            : "bg-muted/30 text-muted-foreground/40 border border-border/30",
                      ].join(" ")}
                    >
                      {tech}
                    </div>
                  );
                },
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Sample Images */}
      <motion.div
        className="w-full"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.25 }}
      >
        <div className="flex items-center gap-2 mb-3">
          <Zap className="w-3.5 h-3.5 text-muted-foreground" />
          <p className="font-mono text-xs text-muted-foreground uppercase tracking-widest">
            Quick Test Samples
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {SAMPLE_IMAGES.map((sample, i) => (
            <motion.button
              key={sample.id}
              data-ocid={`scan.sample.${i + 1}`}
              onClick={() => loadSampleImage(sample)}
              className={[
                "relative text-left p-3 rounded-lg border transition-all duration-200 group",
                "terminal-border hover:border-primary/60",
                previewUrl === sample.src
                  ? "border-primary/60 bg-primary/5"
                  : "",
              ].join(" ")}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded border border-border/50 bg-muted/30 flex items-center justify-center shrink-0 overflow-hidden">
                  <ImageIcon className="w-5 h-5 text-muted-foreground/50 group-hover:text-primary/50 transition-colors" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-xs text-foreground font-medium truncate">
                    {sample.label}
                  </p>
                  <p className="font-mono text-[11px] text-muted-foreground truncate mt-0.5">
                    {sample.description}
                  </p>
                  <Badge
                    variant={
                      sample.tagColor === "destructive"
                        ? "destructive"
                        : "outline"
                    }
                    className={[
                      "mt-1.5 text-[9px] px-1 py-0 font-mono",
                      sample.tagColor === "secondary"
                        ? "border-yellow-500/40 text-yellow-400"
                        : sample.tagColor === "outline"
                          ? "border-primary/40 text-primary/70"
                          : "",
                    ].join(" ")}
                  >
                    {sample.tag}
                  </Badge>
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      </motion.div>

      {/* ── Info Footer */}
      <motion.div
        className="w-full pb-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
      >
        <div className="grid grid-cols-3 gap-3">
          {[
            {
              icon: "🔬",
              label: "6 Techniques",
              desc: "LSB · DCT · Metadata · Palette · Spread · File",
            },
            {
              icon: "🤖",
              label: "AI Powered",
              desc: "Groq-based threat explanation engine",
            },
            {
              icon: "🔗",
              label: "Chain Logged",
              desc: "Blockchain-style immutable audit trail",
            },
          ].map((item) => (
            <div
              key={item.label}
              className="p-3 rounded border border-border/40 bg-card/50 text-center"
            >
              <div className="text-lg mb-1">{item.icon}</div>
              <p className="font-mono text-[11px] text-foreground font-medium">
                {item.label}
              </p>
              <p className="font-mono text-[10px] text-muted-foreground mt-0.5 leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Failed to load image"));
    img.src = src;
  });
}
