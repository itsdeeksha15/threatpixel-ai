import { create } from "zustand";
import type {
  AppState,
  MitigationTechnique,
  ScanPhase,
  ScanResult,
} from "../types";

interface AppStore extends AppState {
  setCurrentScan: (scan: ScanResult | null) => void;
  setScanPhase: (phase: ScanPhase) => void;
  setSelectedMitigation: (m: MitigationTechnique | null) => void;
  setScanHistory: (history: ScanResult[]) => void;
  addScanToHistory: (scan: ScanResult) => void;
  setMitigatedImageUrl: (url: string | null) => void;
  setOriginalImageUrl: (url: string | null) => void;
  setError: (error: string | null) => void;
  resetScan: () => void;
}

const initialState: AppState = {
  currentScan: null,
  scanPhase: "idle",
  selectedMitigation: null,
  scanHistory: [],
  mitigatedImageUrl: null,
  originalImageUrl: null,
  error: null,
};

export const useAppStore = create<AppStore>((set) => ({
  ...initialState,

  setCurrentScan: (scan) => set({ currentScan: scan }),
  setScanPhase: (phase) => set({ scanPhase: phase }),
  setSelectedMitigation: (m) => set({ selectedMitigation: m }),
  setScanHistory: (history) => set({ scanHistory: history }),
  addScanToHistory: (scan) =>
    set((state) => ({
      scanHistory: [scan, ...state.scanHistory].slice(0, 100),
    })),
  setMitigatedImageUrl: (url) => set({ mitigatedImageUrl: url }),
  setOriginalImageUrl: (url) => set({ originalImageUrl: url }),
  setError: (error) => set({ error }),
  resetScan: () =>
    set({
      currentScan: null,
      scanPhase: "idle",
      selectedMitigation: null,
      mitigatedImageUrl: null,
      originalImageUrl: null,
      error: null,
    }),
}));
