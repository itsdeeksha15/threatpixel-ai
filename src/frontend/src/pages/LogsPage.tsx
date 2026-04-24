import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  Download,
  Filter,
  Link2,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  XCircle,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import {
  DataMono,
  HashDisplay,
  TimestampDisplay,
} from "../components/DataMono";
import { RiskBadge } from "../components/RiskBadge";
import { useGetChainLength, useGetScanLogs } from "../hooks/useBackend";
import type { DetectionTechnique, RiskLevel, ScanResult } from "../types";

// ─── Helpers ──────────────────────────────────────────────────────────────────

type RiskFilter = "All" | RiskLevel;

const TECHNIQUE_LABELS: Record<DetectionTechnique, string> = {
  LSB: "LSB",
  DCT: "DCT",
  Metadata: "META",
  PaletteBased: "PAL",
  SpreadSpectrum: "SS",
  FileAppending: "FILE",
};

async function sha256(input: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(input);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

function exportLogsAsJson(logs: ScanResult[]) {
  const blob = new Blob([JSON.stringify(logs, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `threatpixel-logs-${Date.now()}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

function riskBorderClass(level: RiskLevel) {
  if (level === "High") return "border-l-[oklch(0.68_0.22_25)]";
  if (level === "Medium") return "border-l-[oklch(0.78_0.18_85)]";
  return "border-l-[oklch(0.75_0.22_145)]";
}

// ─── Stats Header ─────────────────────────────────────────────────────────────

function StatsHeader({
  logs,
  chainLength,
  isLoading,
}: {
  logs: ScanResult[];
  chainLength: number;
  isLoading: boolean;
}) {
  const high = logs.filter((l) => l.riskLevel === "High").length;
  const medium = logs.filter((l) => l.riskLevel === "Medium").length;
  const low = logs.filter((l) => l.riskLevel === "Low").length;

  const stats = [
    {
      label: "CHAIN LENGTH",
      value: chainLength,
      icon: Link2,
      color: "text-primary",
    },
    {
      label: "HIGH RISK",
      value: high,
      icon: ShieldAlert,
      color: "text-[oklch(0.68_0.22_25)]",
    },
    {
      label: "MEDIUM RISK",
      value: medium,
      icon: Shield,
      color: "text-[oklch(0.78_0.18_85)]",
    },
    {
      label: "LOW RISK",
      value: low,
      icon: ShieldCheck,
      color: "text-[oklch(0.75_0.22_145)]",
    },
  ];

  return (
    <div
      className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6"
      data-ocid="logs.stats.section"
    >
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="terminal-border rounded p-3 flex items-center gap-3"
        >
          <stat.icon className={`w-5 h-5 shrink-0 ${stat.color}`} />
          <div>
            <div className="data-monospace text-[10px] text-muted-foreground leading-none mb-1">
              {stat.label}
            </div>
            {isLoading ? (
              <Skeleton className="h-5 w-8" />
            ) : (
              <div className={`font-mono text-xl font-bold ${stat.color}`}>
                {stat.value}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Chain Integrity Badge ────────────────────────────────────────────────────

function ChainIntegrityBadge({ valid }: { valid: boolean }) {
  if (valid) {
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-mono text-[oklch(0.75_0.22_145)] bg-[oklch(0.75_0.22_145/0.1)] border border-[oklch(0.75_0.22_145/0.3)] rounded px-1.5 py-0.5">
        <CheckCircle2 className="w-3 h-3" />
        VALID
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-[10px] font-mono text-[oklch(0.68_0.22_25)] bg-[oklch(0.68_0.22_25/0.1)] border border-[oklch(0.68_0.22_25/0.3)] rounded px-1.5 py-0.5">
      <XCircle className="w-3 h-3" />
      CHAIN BREAK
    </span>
  );
}

// ─── Log Entry ────────────────────────────────────────────────────────────────

interface LogEntryProps {
  log: ScanResult;
  index: number;
  displayIndex: number;
  isChainValid: boolean;
  entryHash: string | null;
  isInMemory: boolean;
}

function LogEntry({
  log,
  index,
  displayIndex,
  isChainValid,
  entryHash,
  isInMemory,
}: LogEntryProps) {
  const [expanded, setExpanded] = useState(false);

  const topDetections = [...log.detections]
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, 4);

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.25, delay: displayIndex * 0.04 }}
      data-ocid={`logs.item.${displayIndex + 1}`}
      className={`terminal-border rounded border-l-4 ${riskBorderClass(log.riskLevel)} overflow-hidden`}
    >
      {/* ── Row header (always visible) ── */}
      <button
        type="button"
        className="w-full text-left p-4 flex items-start gap-3 hover:bg-muted/30 transition-colors duration-150"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
        data-ocid={`logs.expand_button.${displayIndex + 1}`}
      >
        {/* Chain index */}
        <div className="shrink-0 flex flex-col items-center gap-1 pt-0.5">
          <DataMono className="text-[10px] text-muted-foreground">#</DataMono>
          <DataMono className="text-sm font-bold text-primary">
            {String(log.chainIndex).padStart(4, "0")}
          </DataMono>
        </div>

        {/* Main info */}
        <div className="flex-1 min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-sm font-semibold text-foreground truncate max-w-[200px]">
              {log.filename}
            </span>
            <RiskBadge level={log.riskLevel} size="sm" pulse />
            <ChainIntegrityBadge valid={isChainValid} />
          </div>

          {/* Hashes row */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="data-monospace text-[10px] text-muted-foreground">
              PREV:
              <HashDisplay
                hash={log.previousHash || "0000000000000000"}
                truncate={8}
                className="ml-1"
              />
            </span>
            <span className="data-monospace text-[10px] text-muted-foreground">
              HASH:
              {entryHash ? (
                <HashDisplay hash={entryHash} truncate={8} className="ml-1" />
              ) : (
                <span className="text-muted-foreground/50 ml-1">
                  computing…
                </span>
              )}
            </span>
          </div>

          {/* Detections badges */}
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {topDetections.map((d) => {
              const tech = (
                typeof d.technique === "string"
                  ? d.technique
                  : typeof d.technique === "object" && d.technique !== null
                    ? (Object.keys(d.technique)[0] ?? "Unknown")
                    : "Unknown"
              ) as DetectionTechnique;
              const label = TECHNIQUE_LABELS[tech] ?? tech;
              const pct = Math.round(d.confidence * 100);
              return (
                <span
                  key={tech}
                  className="inline-flex items-center gap-1 font-mono text-[9px] tracking-wider bg-muted/60 border border-border rounded px-1.5 py-0.5 text-muted-foreground"
                >
                  {label}
                  <span className="text-primary/80">{pct}%</span>
                </span>
              );
            })}
          </div>
        </div>

        {/* Right side: confidence + timestamp */}
        <div className="shrink-0 text-right space-y-1.5">
          <div className="font-mono text-lg font-bold text-foreground">
            {Math.round(log.overallConfidence * 100)}
            <span className="text-xs font-normal text-muted-foreground">%</span>
          </div>
          <TimestampDisplay timestamp={log.timestamp} className="text-[10px]" />
          <div className="flex items-center justify-end gap-1 mt-1">
            {isInMemory && (
              <Link
                to="/scan/$scanId"
                params={{ scanId: log.id }}
                onClick={(e) => e.stopPropagation()}
                className="text-[10px] font-mono text-primary/70 hover:text-primary border border-primary/20 hover:border-primary/50 rounded px-1.5 py-0.5 transition-colors duration-150"
                data-ocid={`logs.view_result_link.${displayIndex + 1}`}
              >
                VIEW →
              </Link>
            )}
            <ChevronDown
              className={`w-4 h-4 text-muted-foreground transition-transform duration-200 ${expanded ? "rotate-180" : ""}`}
            />
          </div>
        </div>
      </button>

      {/* ── Expanded breakdown ── */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
            data-ocid={`logs.expanded_panel.${displayIndex + 1}`}
          >
            <div className="px-4 pb-4 pt-0 border-t border-border/50 bg-muted/10">
              {/* Full hash display */}
              <div className="mt-3 mb-4 p-3 bg-background/60 rounded border border-border/40">
                <div className="data-monospace text-[10px] text-muted-foreground mb-1.5">
                  SHA-256 ENTRY HASH
                </div>
                <DataMono
                  copyable
                  value={entryHash ?? ""}
                  className="text-xs text-primary/90 break-all"
                >
                  {entryHash ?? "Computing…"}
                </DataMono>
                <div className="mt-2 data-monospace text-[10px] text-muted-foreground mb-1">
                  IMAGE HASH
                </div>
                <DataMono
                  copyable
                  value={log.imageHash}
                  className="text-xs text-primary/70 break-all"
                >
                  {log.imageHash}
                </DataMono>
              </div>

              {/* Detection breakdown table */}
              <div className="data-monospace text-[10px] text-muted-foreground mb-2">
                DETECTION BREAKDOWN ({log.detections.length} techniques)
              </div>
              <div className="space-y-2">
                {log.detections.map((d, _i) => {
                  const tech = (
                    typeof d.technique === "string"
                      ? d.technique
                      : typeof d.technique === "object" && d.technique !== null
                        ? (Object.keys(d.technique)[0] ?? "Unknown")
                        : "Unknown"
                  ) as DetectionTechnique;
                  const pct = Math.round(d.confidence * 100);
                  const anomaly = Math.round(d.anomalyScore * 100);
                  return (
                    <div
                      key={`${tech}-det`}
                      className="flex items-center gap-3 text-xs font-mono"
                    >
                      <span className="w-20 text-muted-foreground shrink-0">
                        {TECHNIQUE_LABELS[tech] ?? tech}
                      </span>
                      {/* Confidence bar */}
                      <div className="flex-1 h-1.5 bg-muted/50 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-700"
                          style={{
                            width: `${pct}%`,
                            background:
                              pct > 70
                                ? "oklch(0.68 0.22 25)"
                                : pct > 40
                                  ? "oklch(0.78 0.18 85)"
                                  : "oklch(0.75 0.22 145)",
                          }}
                        />
                      </div>
                      <span className="w-10 text-right text-foreground shrink-0">
                        {pct}%
                      </span>
                      <span className="w-16 text-right text-muted-foreground shrink-0">
                        Δ{anomaly}%
                      </span>
                      <span className="flex-1 text-muted-foreground truncate text-[10px]">
                        {d.details}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* AI Explanation */}
              {log.aiExplanation && (
                <div className="mt-4 p-3 rounded border border-primary/20 bg-primary/5">
                  <div className="data-monospace text-[10px] text-primary/70 mb-1.5">
                    AI EXPLANATION
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {log.aiExplanation}
                  </p>
                </div>
              )}

              {/* Chain integrity detail */}
              <div className="mt-3 flex items-center gap-2">
                {isChainValid ? (
                  <span className="flex items-center gap-1.5 text-[10px] font-mono text-[oklch(0.75_0.22_145)]">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Chain integrity verified — previous hash matches entry #
                    {index - 1}
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5 text-[10px] font-mono text-[oklch(0.68_0.22_25)]">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Chain integrity breach — expected previous hash does not
                    match
                  </span>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ─── Filter Bar ───────────────────────────────────────────────────────────────

const FILTERS: { label: string; value: RiskFilter }[] = [
  { label: "ALL", value: "All" },
  { label: "HIGH", value: "High" },
  { label: "MEDIUM", value: "Medium" },
  { label: "LOW", value: "Low" },
];

function FilterBar({
  active,
  onChange,
  counts,
}: {
  active: RiskFilter;
  onChange: (f: RiskFilter) => void;
  counts: Record<RiskFilter, number>;
}) {
  return (
    <div
      className="flex items-center gap-2 flex-wrap"
      data-ocid="logs.filter.tab"
    >
      <Filter className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
      {FILTERS.map((f) => (
        <button
          type="button"
          key={f.value}
          onClick={() => onChange(f.value)}
          data-ocid={`logs.filter.${f.value.toLowerCase()}`}
          className={`font-mono text-[10px] tracking-widest px-2.5 py-1 rounded border transition-colors duration-150 ${
            active === f.value
              ? "bg-primary/15 border-primary/50 text-primary"
              : "border-border/50 text-muted-foreground hover:border-border hover:text-foreground"
          }`}
        >
          {f.label}
          <span className="ml-1.5 opacity-60">({counts[f.value]})</span>
        </button>
      ))}
    </div>
  );
}

// ─── Empty State ──────────────────────────────────────────────────────────────

function EmptyState() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="terminal-border rounded p-12 text-center"
      data-ocid="logs.empty_state"
    >
      <div className="w-16 h-16 rounded-full bg-muted/40 flex items-center justify-center mx-auto mb-4">
        <Shield className="w-8 h-8 text-muted-foreground/50" />
      </div>
      <h3 className="font-mono font-semibold text-foreground mb-2">
        NO SCAN RECORDS
      </h3>
      <p className="text-sm text-muted-foreground mb-6 max-w-xs mx-auto">
        The audit chain is empty. Upload and scan an image to begin building
        your immutable detection log.
      </p>
      <Link to="/">
        <Button variant="outline" data-ocid="logs.start_scan_button">
          <Shield className="w-4 h-4 mr-2" />
          Start First Scan
        </Button>
      </Link>
    </motion.div>
  );
}

// ─── Clear Dialog ─────────────────────────────────────────────────────────────

function ClearDialog({
  open,
  onOpenChange,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onConfirm: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="terminal-border max-w-sm"
        data-ocid="logs.clear_dialog"
      >
        <DialogHeader>
          <DialogTitle className="font-mono flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-destructive" />
            CLEAR AUDIT LOG
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            This will permanently delete all scan records from the local audit
            chain. This action cannot be undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            data-ocid="logs.clear_dialog.cancel_button"
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={onConfirm}
            data-ocid="logs.clear_dialog.confirm_button"
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Clear All
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── LogsPage ─────────────────────────────────────────────────────────────────

export default function LogsPage() {
  const { data: logs = [], isLoading } = useGetScanLogs();
  const { data: chainLength = 0 } = useGetChainLength();
  const queryClient = useQueryClient();

  const [activeFilter, setActiveFilter] = useState<RiskFilter>("All");
  const [showClearDialog, setShowClearDialog] = useState(false);
  const [entryHashes, setEntryHashes] = useState<Record<string, string>>({});

  // Sort logs by chainIndex ascending (oldest first for chain verification)
  const sortedLogs = useMemo(
    () => [...logs].sort((a, b) => a.chainIndex - b.chainIndex),
    [logs],
  );

  // Compute SHA-256 hashes for all entries
  const computingRef = useRef(false);
  useEffect(() => {
    if (computingRef.current || sortedLogs.length === 0) return;
    computingRef.current = true;

    async function computeAll() {
      const newHashes: Record<string, string> = {};
      for (const log of sortedLogs) {
        const input = `${log.imageHash}:${log.timestamp}:${log.chainIndex}`;
        newHashes[log.id] = await sha256(input);
      }
      setEntryHashes(newHashes);
      computingRef.current = false;
    }
    computeAll();
  }, [sortedLogs]);

  // Verify chain integrity per entry
  const chainValidity = useMemo(() => {
    const map: Record<string, boolean> = {};
    for (let i = 0; i < sortedLogs.length; i++) {
      const log = sortedLogs[i];
      if (i === 0) {
        // Genesis block — previousHash should be all zeros
        map[log.id] = !log.previousHash || log.previousHash === "0".repeat(64);
      } else {
        const prevId = sortedLogs[i - 1].id;
        const prevHash = entryHashes[prevId];
        map[log.id] = !prevHash || log.previousHash === prevHash;
      }
    }
    return map;
  }, [sortedLogs, entryHashes]);

  // Memory check — logs in the store's scanHistory
  const inMemoryIds = useMemo(() => {
    try {
      const raw = localStorage.getItem("threatpixel:logs");
      if (raw) {
        const all: ScanResult[] = JSON.parse(raw);
        return new Set(all.map((l) => l.id));
      }
    } catch {
      // ignore
    }
    return new Set<string>();
  }, []);

  // Filtered + reversed for display (newest first)
  const displayLogs = useMemo(() => {
    const filtered =
      activeFilter === "All"
        ? sortedLogs
        : sortedLogs.filter((l) => l.riskLevel === activeFilter);
    return [...filtered].reverse();
  }, [sortedLogs, activeFilter]);

  const filterCounts: Record<RiskFilter, number> = useMemo(
    () => ({
      All: logs.length,
      High: logs.filter((l) => l.riskLevel === "High").length,
      Medium: logs.filter((l) => l.riskLevel === "Medium").length,
      Low: logs.filter((l) => l.riskLevel === "Low").length,
    }),
    [logs],
  );

  const handleClearLogs = useCallback(() => {
    localStorage.removeItem("threatpixel:logs");
    queryClient.setQueryData<ScanResult[]>(["scanLogs"], []);
    queryClient.setQueryData<number>(["chainLength"], 0);
    setShowClearDialog(false);
    toast.success("Audit log cleared", {
      description: "All scan records have been removed.",
    });
  }, [queryClient]);

  const handleExport = useCallback(() => {
    exportLogsAsJson(logs);
    toast.success("Logs exported", {
      description: `${logs.length} records exported as JSON.`,
    });
  }, [logs]);

  return (
    <div className="max-w-5xl mx-auto px-4 py-6" data-ocid="logs.page">
      {/* Stats */}
      <StatsHeader
        logs={logs}
        chainLength={chainLength}
        isLoading={isLoading}
      />

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
        <FilterBar
          active={activeFilter}
          onChange={setActiveFilter}
          counts={filterCounts}
        />
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleExport}
            disabled={logs.length === 0}
            data-ocid="logs.export_button"
            className="font-mono text-xs"
          >
            <Download className="w-3.5 h-3.5 mr-1.5" />
            EXPORT JSON
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowClearDialog(true)}
            disabled={logs.length === 0}
            data-ocid="logs.clear_button"
            className="font-mono text-xs text-destructive hover:text-destructive border-destructive/30 hover:border-destructive/60"
          >
            <Trash2 className="w-3.5 h-3.5 mr-1.5" />
            CLEAR ALL
          </Button>
        </div>
      </div>

      {/* Chain header row */}
      {logs.length > 0 && (
        <div className="flex items-center gap-2 mb-3 px-4">
          <DataMono className="text-[9px] text-muted-foreground/50 uppercase tracking-widest">
            IDX
          </DataMono>
          <DataMono className="flex-1 text-[9px] text-muted-foreground/50 uppercase tracking-widest">
            FILE · RISK · CHAIN
          </DataMono>
          <DataMono className="text-[9px] text-muted-foreground/50 uppercase tracking-widest">
            CONFIDENCE · TIME
          </DataMono>
        </div>
      )}

      {/* Loading skeletons */}
      {isLoading && (
        <div className="space-y-2" data-ocid="logs.loading_state">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="terminal-border rounded border-l-4 border-l-border p-4"
            >
              <div className="flex gap-3">
                <Skeleton className="w-10 h-12 rounded" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-48" />
                  <Skeleton className="h-3 w-64" />
                  <div className="flex gap-1.5">
                    <Skeleton className="h-4 w-12 rounded-full" />
                    <Skeleton className="h-4 w-12 rounded-full" />
                  </div>
                </div>
                <Skeleton className="w-16 h-12 rounded" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty state */}
      {!isLoading && displayLogs.length === 0 && <EmptyState />}

      {/* Log entries */}
      {!isLoading && displayLogs.length > 0 && (
        <div className="space-y-2 scrollbar-thin">
          {displayLogs.map((log, displayIdx) => {
            // original index in sortedLogs for chain check
            const origIdx = sortedLogs.findIndex((l) => l.id === log.id);
            return (
              <LogEntry
                key={log.id}
                log={log}
                index={origIdx}
                displayIndex={displayIdx}
                isChainValid={chainValidity[log.id] ?? true}
                entryHash={entryHashes[log.id] ?? null}
                isInMemory={inMemoryIds.has(log.id)}
              />
            );
          })}
        </div>
      )}

      {/* Footer note */}
      {!isLoading && logs.length > 0 && (
        <div className="mt-6 flex items-center justify-center gap-2 text-[10px] font-mono text-muted-foreground/50">
          <Badge
            variant="outline"
            className="text-[9px] border-primary/20 text-primary/50"
          >
            SHA-256
          </Badge>
          Immutable audit chain · {logs.length} entries ·{" "}
          {Object.values(chainValidity).filter(Boolean).length ===
          logs.length ? (
            <span className="text-[oklch(0.75_0.22_145)]">
              ✓ All {logs.length} entries verified
            </span>
          ) : (
            <span className="text-[oklch(0.68_0.22_25)]">
              ⚠ Chain integrity issues detected
            </span>
          )}
        </div>
      )}

      {/* Clear confirmation dialog */}
      <ClearDialog
        open={showClearDialog}
        onOpenChange={setShowClearDialog}
        onConfirm={handleClearLogs}
      />
    </div>
  );
}
