import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ScanResult } from "../types";

// ─── Stub hooks (backend interface is empty — all analysis is frontend-only) ──
// These hooks provide the interface for when backend methods are wired up.
// Currently returns mock/empty data since backendInterface is empty.

export function useGetScanLogs() {
  return useQuery<ScanResult[]>({
    queryKey: ["scanLogs"],
    queryFn: async () => {
      // Backend not yet wired — return from localStorage cache
      try {
        const cached = localStorage.getItem("threatpixel:logs");
        if (cached) return JSON.parse(cached) as ScanResult[];
      } catch {
        // ignore
      }
      return [];
    },
    staleTime: 30_000,
  });
}

export function useStoreScanLog() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (scan: ScanResult) => {
      // Persist to localStorage until backend is wired
      const existing =
        queryClient.getQueryData<ScanResult[]>(["scanLogs"]) ?? [];
      const updated = [scan, ...existing].slice(0, 100);
      try {
        localStorage.setItem("threatpixel:logs", JSON.stringify(updated));
      } catch {
        // storage full — ignore
      }
      return scan;
    },
    onSuccess: (scan) => {
      queryClient.setQueryData<ScanResult[]>(["scanLogs"], (prev) =>
        [scan, ...(prev ?? [])].slice(0, 100),
      );
    },
  });
}

export function useStoreMitigation() {
  return useMutation({
    mutationFn: async (params: {
      scanId: string;
      technique: string;
      success: boolean;
    }) => {
      // Log locally until backend is wired
      console.info("[ThreatPixel] Mitigation stored:", params);
      return params;
    },
  });
}

export function useExplainThreat() {
  return useMutation({
    mutationFn: async (params: {
      imageHash: string;
      detections: Array<{
        technique: string;
        confidence: number;
        details: string;
      }>;
      riskLevel: string;
    }): Promise<string> => {
      // Backend Groq call — returns explanation text
      // This will be wired to actor.explainThreat() when backend bindings are generated
      const techniqueList = params.detections
        .map(
          (d) =>
            `${d.technique} (${(d.confidence * 100).toFixed(1)}% confidence)`,
        )
        .join(", ");

      // Fallback explanation generated client-side
      const riskDescriptions: Record<string, string> = {
        High: "critical steganographic payload detected with high certainty. This image likely contains covert communication channels or embedded malware. Immediate remediation is strongly recommended.",
        Medium:
          "anomalous patterns consistent with steganography were detected. The image may contain concealed data, possibly used for covert messaging or data exfiltration.",
        Low: "minor statistical anomalies were detected, which may indicate benign compression artifacts or low-confidence steganographic content. Further inspection is advised.",
      };

      const desc = riskDescriptions[params.riskLevel] ?? riskDescriptions.Low;
      return `[ThreatPixel AI Analysis] This image contains ${desc} Techniques detected: ${techniqueList}. Image hash: ${params.imageHash.substring(0, 16)}... Recommended action: Apply mitigation immediately and audit the image source.`;
    },
  });
}

export function useGetChainLength() {
  return useQuery<number>({
    queryKey: ["chainLength"],
    queryFn: async () => {
      try {
        const cached = localStorage.getItem("threatpixel:logs");
        if (cached) {
          const logs = JSON.parse(cached) as ScanResult[];
          return logs.length;
        }
      } catch {
        // ignore
      }
      return 0;
    },
  });
}
