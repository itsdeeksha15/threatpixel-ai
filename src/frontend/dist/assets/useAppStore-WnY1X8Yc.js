import { c as createLucideIcon, R as React2 } from "./index-By1Pc2pW.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$1 = [["path", { d: "m9 18 6-6-6-6", key: "mthhwq" }]];
const ChevronRight = createLucideIcon("chevron-right", __iconNode$1);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  [
    "path",
    {
      d: "M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z",
      key: "1xq2db"
    }
  ]
];
const Zap = createLucideIcon("zap", __iconNode);
const createStoreImpl = (createState) => {
  let state;
  const listeners = /* @__PURE__ */ new Set();
  const setState = (partial, replace) => {
    const nextState = typeof partial === "function" ? partial(state) : partial;
    if (!Object.is(nextState, state)) {
      const previousState = state;
      state = (replace != null ? replace : typeof nextState !== "object" || nextState === null) ? nextState : Object.assign({}, state, nextState);
      listeners.forEach((listener) => listener(state, previousState));
    }
  };
  const getState = () => state;
  const getInitialState = () => initialState2;
  const subscribe = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };
  const api = { setState, getState, getInitialState, subscribe };
  const initialState2 = state = createState(setState, getState, api);
  return api;
};
const createStore = (createState) => createState ? createStoreImpl(createState) : createStoreImpl;
const identity = (arg) => arg;
function useStore(api, selector = identity) {
  const slice = React2.useSyncExternalStore(
    api.subscribe,
    React2.useCallback(() => selector(api.getState()), [api, selector]),
    React2.useCallback(() => selector(api.getInitialState()), [api, selector])
  );
  React2.useDebugValue(slice);
  return slice;
}
const createImpl = (createState) => {
  const api = createStore(createState);
  const useBoundStore = (selector) => useStore(api, selector);
  Object.assign(useBoundStore, api);
  return useBoundStore;
};
const create = (createState) => createState ? createImpl(createState) : createImpl;
const initialState = {
  currentScan: null,
  scanPhase: "idle",
  selectedMitigation: null,
  scanHistory: [],
  mitigatedImageUrl: null,
  originalImageUrl: null,
  error: null
};
const useAppStore = create((set) => ({
  ...initialState,
  setCurrentScan: (scan) => set({ currentScan: scan }),
  setScanPhase: (phase) => set({ scanPhase: phase }),
  setSelectedMitigation: (m) => set({ selectedMitigation: m }),
  setScanHistory: (history) => set({ scanHistory: history }),
  addScanToHistory: (scan) => set((state) => ({
    scanHistory: [scan, ...state.scanHistory].slice(0, 100)
  })),
  setMitigatedImageUrl: (url) => set({ mitigatedImageUrl: url }),
  setOriginalImageUrl: (url) => set({ originalImageUrl: url }),
  setError: (error) => set({ error }),
  resetScan: () => set({
    currentScan: null,
    scanPhase: "idle",
    selectedMitigation: null,
    mitigatedImageUrl: null,
    originalImageUrl: null,
    error: null
  })
}));
export {
  ChevronRight as C,
  Zap as Z,
  useAppStore as u
};
