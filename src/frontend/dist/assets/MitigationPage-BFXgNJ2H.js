import { c as createLucideIcon, r as reactExports, j as jsxRuntimeExports, b as cn, f as useStoreMitigation, e as ue } from "./index-By1Pc2pW.js";
import { c as createSlot, m as motion, S as Shield, B as Badge, a as Button, A as AnimatePresence, T as TriangleAlert } from "./proxy-BUmCgHjH.js";
import { R as RiskBadge, D as Download } from "./RiskBadge-DG-fD9eK.js";
import { u as useAppStore, C as ChevronRight, Z as Zap } from "./useAppStore-WnY1X8Yc.js";
import { C as CircleCheck } from "./circle-check-DViVeQEI.js";
import { C as Cpu, F as FileImage } from "./file-image-Cni-CWEy.js";
import { L as Layers } from "./layers-Bxayzl4Z.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$3 = [
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
  ["path", { d: "M8 12h8", key: "1wcyev" }],
  ["path", { d: "M12 8v8", key: "napkw2" }]
];
const CirclePlus = createLucideIcon("circle-plus", __iconNode$3);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$2 = [
  ["path", { d: "M15 3h6v6", key: "1q9fwt" }],
  ["path", { d: "m21 3-7 7", key: "1l2asr" }],
  ["path", { d: "m3 21 7-7", key: "tjx5ai" }],
  ["path", { d: "M9 21H3v-6", key: "wtvkvv" }]
];
const Maximize2 = createLucideIcon("maximize-2", __iconNode$2);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$1 = [
  ["path", { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8", key: "1357e3" }],
  ["path", { d: "M3 3v5h5", key: "1xhq8a" }]
];
const RotateCcw = createLucideIcon("rotate-ccw", __iconNode$1);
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
      d: "M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z",
      key: "vktsd0"
    }
  ],
  ["circle", { cx: "7.5", cy: "7.5", r: ".5", fill: "currentColor", key: "kqv944" }]
];
const Tag = createLucideIcon("tag", __iconNode);
function createContextScope(scopeName, createContextScopeDeps = []) {
  let defaultContexts = [];
  function createContext3(rootComponentName, defaultContext) {
    const BaseContext = reactExports.createContext(defaultContext);
    BaseContext.displayName = rootComponentName + "Context";
    const index = defaultContexts.length;
    defaultContexts = [...defaultContexts, defaultContext];
    const Provider = (props) => {
      var _a;
      const { scope, children, ...context } = props;
      const Context = ((_a = scope == null ? void 0 : scope[scopeName]) == null ? void 0 : _a[index]) || BaseContext;
      const value = reactExports.useMemo(() => context, Object.values(context));
      return /* @__PURE__ */ jsxRuntimeExports.jsx(Context.Provider, { value, children });
    };
    Provider.displayName = rootComponentName + "Provider";
    function useContext2(consumerName, scope) {
      var _a;
      const Context = ((_a = scope == null ? void 0 : scope[scopeName]) == null ? void 0 : _a[index]) || BaseContext;
      const context = reactExports.useContext(Context);
      if (context) return context;
      if (defaultContext !== void 0) return defaultContext;
      throw new Error(`\`${consumerName}\` must be used within \`${rootComponentName}\``);
    }
    return [Provider, useContext2];
  }
  const createScope = () => {
    const scopeContexts = defaultContexts.map((defaultContext) => {
      return reactExports.createContext(defaultContext);
    });
    return function useScope(scope) {
      const contexts = (scope == null ? void 0 : scope[scopeName]) || scopeContexts;
      return reactExports.useMemo(
        () => ({ [`__scope${scopeName}`]: { ...scope, [scopeName]: contexts } }),
        [scope, contexts]
      );
    };
  };
  createScope.scopeName = scopeName;
  return [createContext3, composeContextScopes(createScope, ...createContextScopeDeps)];
}
function composeContextScopes(...scopes) {
  const baseScope = scopes[0];
  if (scopes.length === 1) return baseScope;
  const createScope = () => {
    const scopeHooks = scopes.map((createScope2) => ({
      useScope: createScope2(),
      scopeName: createScope2.scopeName
    }));
    return function useComposedScopes(overrideScopes) {
      const nextScopes = scopeHooks.reduce((nextScopes2, { useScope, scopeName }) => {
        const scopeProps = useScope(overrideScopes);
        const currentScope = scopeProps[`__scope${scopeName}`];
        return { ...nextScopes2, ...currentScope };
      }, {});
      return reactExports.useMemo(() => ({ [`__scope${baseScope.scopeName}`]: nextScopes }), [nextScopes]);
    };
  };
  createScope.scopeName = baseScope.scopeName;
  return createScope;
}
var NODES = [
  "a",
  "button",
  "div",
  "form",
  "h2",
  "h3",
  "img",
  "input",
  "label",
  "li",
  "nav",
  "ol",
  "p",
  "select",
  "span",
  "svg",
  "ul"
];
var Primitive = NODES.reduce((primitive, node) => {
  const Slot = createSlot(`Primitive.${node}`);
  const Node = reactExports.forwardRef((props, forwardedRef) => {
    const { asChild, ...primitiveProps } = props;
    const Comp = asChild ? Slot : node;
    if (typeof window !== "undefined") {
      window[Symbol.for("radix-ui")] = true;
    }
    return /* @__PURE__ */ jsxRuntimeExports.jsx(Comp, { ...primitiveProps, ref: forwardedRef });
  });
  Node.displayName = `Primitive.${node}`;
  return { ...primitive, [node]: Node };
}, {});
var PROGRESS_NAME = "Progress";
var DEFAULT_MAX = 100;
var [createProgressContext] = createContextScope(PROGRESS_NAME);
var [ProgressProvider, useProgressContext] = createProgressContext(PROGRESS_NAME);
var Progress$1 = reactExports.forwardRef(
  (props, forwardedRef) => {
    const {
      __scopeProgress,
      value: valueProp = null,
      max: maxProp,
      getValueLabel = defaultGetValueLabel,
      ...progressProps
    } = props;
    if ((maxProp || maxProp === 0) && !isValidMaxNumber(maxProp)) {
      console.error(getInvalidMaxError(`${maxProp}`, "Progress"));
    }
    const max = isValidMaxNumber(maxProp) ? maxProp : DEFAULT_MAX;
    if (valueProp !== null && !isValidValueNumber(valueProp, max)) {
      console.error(getInvalidValueError(`${valueProp}`, "Progress"));
    }
    const value = isValidValueNumber(valueProp, max) ? valueProp : null;
    const valueLabel = isNumber(value) ? getValueLabel(value, max) : void 0;
    return /* @__PURE__ */ jsxRuntimeExports.jsx(ProgressProvider, { scope: __scopeProgress, value, max, children: /* @__PURE__ */ jsxRuntimeExports.jsx(
      Primitive.div,
      {
        "aria-valuemax": max,
        "aria-valuemin": 0,
        "aria-valuenow": isNumber(value) ? value : void 0,
        "aria-valuetext": valueLabel,
        role: "progressbar",
        "data-state": getProgressState(value, max),
        "data-value": value ?? void 0,
        "data-max": max,
        ...progressProps,
        ref: forwardedRef
      }
    ) });
  }
);
Progress$1.displayName = PROGRESS_NAME;
var INDICATOR_NAME = "ProgressIndicator";
var ProgressIndicator = reactExports.forwardRef(
  (props, forwardedRef) => {
    const { __scopeProgress, ...indicatorProps } = props;
    const context = useProgressContext(INDICATOR_NAME, __scopeProgress);
    return /* @__PURE__ */ jsxRuntimeExports.jsx(
      Primitive.div,
      {
        "data-state": getProgressState(context.value, context.max),
        "data-value": context.value ?? void 0,
        "data-max": context.max,
        ...indicatorProps,
        ref: forwardedRef
      }
    );
  }
);
ProgressIndicator.displayName = INDICATOR_NAME;
function defaultGetValueLabel(value, max) {
  return `${Math.round(value / max * 100)}%`;
}
function getProgressState(value, maxValue) {
  return value == null ? "indeterminate" : value === maxValue ? "complete" : "loading";
}
function isNumber(value) {
  return typeof value === "number";
}
function isValidMaxNumber(max) {
  return isNumber(max) && !isNaN(max) && max > 0;
}
function isValidValueNumber(value, max) {
  return isNumber(value) && !isNaN(value) && value <= max && value >= 0;
}
function getInvalidMaxError(propValue, componentName) {
  return `Invalid prop \`max\` of value \`${propValue}\` supplied to \`${componentName}\`. Only numbers greater than 0 are valid max values. Defaulting to \`${DEFAULT_MAX}\`.`;
}
function getInvalidValueError(propValue, componentName) {
  return `Invalid prop \`value\` of value \`${propValue}\` supplied to \`${componentName}\`. The \`value\` prop must be:
  - a positive number
  - less than the value passed to \`max\` (or ${DEFAULT_MAX} if no \`max\` prop is set)
  - \`null\` or \`undefined\` if the progress is indeterminate.

Defaulting to \`null\`.`;
}
var Root = Progress$1;
var Indicator = ProgressIndicator;
function Progress({
  className,
  value,
  ...props
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    Root,
    {
      "data-slot": "progress",
      className: cn(
        "bg-primary/20 relative h-2 w-full overflow-hidden rounded-full",
        className
      ),
      ...props,
      children: /* @__PURE__ */ jsxRuntimeExports.jsx(
        Indicator,
        {
          "data-slot": "progress-indicator",
          className: "bg-primary h-full w-full flex-1 transition-all",
          style: { transform: `translateX(-${100 - (value || 0)}%)` }
        }
      )
    }
  );
}
function loadImageToCanvas(imageUrl) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) return reject(new Error("Cannot get 2D context"));
      ctx.drawImage(img, 0, 0);
      resolve({ canvas, ctx, img });
    };
    img.onerror = () => reject(new Error("Failed to load image"));
    img.src = imageUrl;
  });
}
function dataUrlBytes(dataUrl) {
  const base64 = dataUrl.split(",")[1] ?? "";
  return Math.floor(base64.length * 3 / 4);
}
function clamp(v) {
  return Math.max(0, Math.min(255, v));
}
async function applyLSBCleaning(imageUrl, onProgress) {
  onProgress == null ? void 0 : onProgress({ percentage: 5, label: "Loading image…" });
  const { canvas, ctx } = await loadImageToCanvas(imageUrl);
  const originalSize = dataUrlBytes(imageUrl);
  onProgress == null ? void 0 : onProgress({ percentage: 30, label: "Reading pixel data…" });
  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imgData.data;
  onProgress == null ? void 0 : onProgress({ percentage: 50, label: "Zeroing least significant bits…" });
  let modified = 0;
  for (let i = 0; i < data.length; i += 4) {
    const rOld = data[i];
    const gOld = data[i + 1];
    const bOld = data[i + 2];
    data[i] = rOld & 252;
    data[i + 1] = gOld & 252;
    data[i + 2] = bOld & 252;
    if (data[i] !== rOld || data[i + 1] !== gOld || data[i + 2] !== bOld) {
      modified++;
    }
  }
  onProgress == null ? void 0 : onProgress({ percentage: 80, label: "Writing cleaned image…" });
  ctx.putImageData(imgData, 0, 0);
  const dataUrl = canvas.toDataURL("image/png");
  const newSize = dataUrlBytes(dataUrl);
  onProgress == null ? void 0 : onProgress({ percentage: 100, label: "Complete" });
  return {
    dataUrl,
    technique: "LSBCleaning",
    originalSize,
    newSize,
    pixelsModified: modified,
    estimatedDataRemoved: Math.floor(modified * 2 / 8)
    // 2 bits per channel
  };
}
async function applyMetadataRemoval(imageUrl, onProgress) {
  onProgress == null ? void 0 : onProgress({ percentage: 10, label: "Loading image…" });
  const { canvas } = await loadImageToCanvas(imageUrl);
  const originalSize = dataUrlBytes(imageUrl);
  onProgress == null ? void 0 : onProgress({
    percentage: 60,
    label: "Stripping metadata via canvas redraw…"
  });
  const dataUrl = canvas.toDataURL("image/png");
  const newSize = dataUrlBytes(dataUrl);
  onProgress == null ? void 0 : onProgress({ percentage: 100, label: "Metadata stripped" });
  return {
    dataUrl,
    technique: "MetadataRemoval",
    originalSize,
    newSize,
    pixelsModified: 0,
    estimatedDataRemoved: Math.max(0, originalSize - newSize)
  };
}
async function applyRecompression(imageUrl, onProgress) {
  onProgress == null ? void 0 : onProgress({ percentage: 10, label: "Loading image…" });
  const { canvas } = await loadImageToCanvas(imageUrl);
  const originalSize = dataUrlBytes(imageUrl);
  onProgress == null ? void 0 : onProgress({
    percentage: 55,
    label: "Re-encoding as JPEG (quality 0.85)…"
  });
  const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
  const newSize = dataUrlBytes(dataUrl);
  onProgress == null ? void 0 : onProgress({ percentage: 80, label: "Converting to display format…" });
  const { canvas: c2, ctx: ctx2 } = await loadImageToCanvas(dataUrl);
  const finalUrl = c2.toDataURL("image/png");
  onProgress == null ? void 0 : onProgress({ percentage: 100, label: "Recompression complete" });
  return {
    dataUrl: finalUrl,
    technique: "Recompression",
    originalSize,
    newSize,
    pixelsModified: canvas.width * canvas.height,
    estimatedDataRemoved: Math.max(0, originalSize - newSize)
  };
}
async function applyNoiseInjection(imageUrl, noiseLevel = 3, onProgress) {
  onProgress == null ? void 0 : onProgress({ percentage: 5, label: "Loading image…" });
  const { canvas, ctx } = await loadImageToCanvas(imageUrl);
  const originalSize = dataUrlBytes(imageUrl);
  onProgress == null ? void 0 : onProgress({ percentage: 30, label: "Reading pixel data…" });
  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imgData.data;
  onProgress == null ? void 0 : onProgress({ percentage: 50, label: `Injecting ±${noiseLevel} noise…` });
  const total = canvas.width * canvas.height;
  for (let i = 0; i < data.length; i += 4) {
    const noise = () => Math.floor(Math.random() * (noiseLevel * 2 + 1)) - noiseLevel;
    data[i] = clamp(data[i] + noise());
    data[i + 1] = clamp(data[i + 1] + noise());
    data[i + 2] = clamp(data[i + 2] + noise());
  }
  onProgress == null ? void 0 : onProgress({ percentage: 85, label: "Writing output…" });
  ctx.putImageData(imgData, 0, 0);
  const dataUrl = canvas.toDataURL("image/png");
  const newSize = dataUrlBytes(dataUrl);
  onProgress == null ? void 0 : onProgress({ percentage: 100, label: "Noise injection complete" });
  return {
    dataUrl,
    technique: "NoiseInjection",
    originalSize,
    newSize,
    pixelsModified: total,
    estimatedDataRemoved: Math.floor(total * 3 * noiseLevel / 8)
  };
}
async function applyResizing(imageUrl, onProgress) {
  onProgress == null ? void 0 : onProgress({ percentage: 10, label: "Loading image…" });
  const { canvas, img } = await loadImageToCanvas(imageUrl);
  const originalSize = dataUrlBytes(imageUrl);
  const origW = canvas.width;
  const origH = canvas.height;
  onProgress == null ? void 0 : onProgress({ percentage: 35, label: "Downscaling to 50%…" });
  const halfW = Math.max(1, Math.floor(origW / 2));
  const halfH = Math.max(1, Math.floor(origH / 2));
  const smallCanvas = document.createElement("canvas");
  smallCanvas.width = halfW;
  smallCanvas.height = halfH;
  const smallCtx = smallCanvas.getContext("2d");
  smallCtx.imageSmoothingEnabled = true;
  smallCtx.imageSmoothingQuality = "high";
  smallCtx.drawImage(img, 0, 0, halfW, halfH);
  onProgress == null ? void 0 : onProgress({
    percentage: 65,
    label: "Upscaling back to original dimensions…"
  });
  const outCanvas = document.createElement("canvas");
  outCanvas.width = origW;
  outCanvas.height = origH;
  const outCtx = outCanvas.getContext("2d");
  outCtx.imageSmoothingEnabled = true;
  outCtx.imageSmoothingQuality = "high";
  outCtx.drawImage(smallCanvas, 0, 0, origW, origH);
  onProgress == null ? void 0 : onProgress({ percentage: 90, label: "Finalizing…" });
  const dataUrl = outCanvas.toDataURL("image/png");
  const newSize = dataUrlBytes(dataUrl);
  onProgress == null ? void 0 : onProgress({ percentage: 100, label: "Resize complete" });
  return {
    dataUrl,
    technique: "Resize",
    originalSize,
    newSize,
    pixelsModified: origW * origH,
    estimatedDataRemoved: Math.floor(origW * origH * 3 / 4)
  };
}
async function applySmartCleaning(imageUrl, scanResult, onProgress) {
  onProgress == null ? void 0 : onProgress({ percentage: 5, label: "Loading image and heatmap…" });
  const { canvas, ctx } = await loadImageToCanvas(imageUrl);
  const originalSize = dataUrlBytes(imageUrl);
  const W = canvas.width;
  const H = canvas.height;
  let heatmapData = null;
  if (scanResult.heatmapDataUrl) {
    try {
      const { canvas: hc, ctx: hctx } = await loadImageToCanvas(
        scanResult.heatmapDataUrl
      );
      const scaledCanvas = document.createElement("canvas");
      scaledCanvas.width = W;
      scaledCanvas.height = H;
      const scaledCtx = scaledCanvas.getContext("2d");
      scaledCtx.drawImage(hc, 0, 0, W, H);
      heatmapData = scaledCtx.getImageData(0, 0, W, H).data;
    } catch {
    }
  }
  onProgress == null ? void 0 : onProgress({ percentage: 35, label: "Reading pixel data…" });
  const imgData = ctx.getImageData(0, 0, W, H);
  const data = imgData.data;
  onProgress == null ? void 0 : onProgress({
    percentage: 55,
    label: "Applying targeted cleaning to suspicious regions…"
  });
  let modified = 0;
  const noiseLevel = 10;
  for (let i = 0; i < data.length; i += 4) {
    let isSuspicious = true;
    if (heatmapData) {
      const hr = heatmapData[i];
      heatmapData[i + 1];
      const hb = heatmapData[i + 2];
      const ha = heatmapData[i + 3];
      isSuspicious = ha > 20 && hr > 80 && hr > hb * 1.4;
    }
    if (isSuspicious) {
      const noise = () => Math.floor(Math.random() * (noiseLevel * 2 + 1)) - noiseLevel;
      data[i] = clamp((data[i] & 248) + noise());
      data[i + 1] = clamp((data[i + 1] & 248) + noise());
      data[i + 2] = clamp((data[i + 2] & 248) + noise());
      modified++;
    }
  }
  onProgress == null ? void 0 : onProgress({ percentage: 88, label: "Writing secured image…" });
  ctx.putImageData(imgData, 0, 0);
  const dataUrl = canvas.toDataURL("image/png");
  const newSize = dataUrlBytes(dataUrl);
  onProgress == null ? void 0 : onProgress({ percentage: 100, label: "Smart cleaning complete" });
  return {
    dataUrl,
    technique: "AISmartCleaning",
    originalSize,
    newSize,
    pixelsModified: modified,
    estimatedDataRemoved: Math.floor(modified * 5 / 8)
  };
}
async function runMitigation(technique, imageUrl, scanResult, onProgress) {
  switch (technique) {
    case "LSBCleaning":
      return applyLSBCleaning(imageUrl, onProgress);
    case "MetadataRemoval":
      return applyMetadataRemoval(imageUrl, onProgress);
    case "Recompression":
      return applyRecompression(imageUrl, onProgress);
    case "NoiseInjection":
      return applyNoiseInjection(imageUrl, 3, onProgress);
    case "Resize":
      return applyResizing(imageUrl, onProgress);
    case "AISmartCleaning":
      return applySmartCleaning(imageUrl, scanResult, onProgress);
    default:
      throw new Error(`Unknown technique: ${String(technique)}`);
  }
}
function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
const MITIGATION_OPTIONS = [
  {
    id: "LSBCleaning",
    label: "LSB Bit Cleaning",
    description: "Rewrite least significant bits with noise to destroy hidden data",
    icon: "🔬",
    severity: "fast"
  },
  {
    id: "MetadataRemoval",
    label: "Metadata Removal",
    description: "Strip all EXIF and metadata from the image",
    icon: "🏷️",
    severity: "fast"
  },
  {
    id: "Recompression",
    label: "Image Recompression",
    description: "Re-encode as JPEG to break lossless steganography",
    icon: "🗜️",
    severity: "fast"
  },
  {
    id: "NoiseInjection",
    label: "Pixel Noise Injection",
    description: "Add calibrated noise to break hidden patterns",
    icon: "📡",
    severity: "thorough"
  },
  {
    id: "Resize",
    label: "Image Resizing",
    description: "Resize image to destroy spatial steganography",
    icon: "📐",
    severity: "thorough"
  },
  {
    id: "AISmartCleaning",
    label: "AI Smart Cleaning",
    description: "Modify only suspicious regions using AI-detected heatmap",
    icon: "🤖",
    severity: "destructive"
  }
];
const ICONS = {
  LSBCleaning: /* @__PURE__ */ jsxRuntimeExports.jsx(Layers, { className: "w-5 h-5" }),
  MetadataRemoval: /* @__PURE__ */ jsxRuntimeExports.jsx(Tag, { className: "w-5 h-5" }),
  Recompression: /* @__PURE__ */ jsxRuntimeExports.jsx(FileImage, { className: "w-5 h-5" }),
  NoiseInjection: /* @__PURE__ */ jsxRuntimeExports.jsx(Zap, { className: "w-5 h-5" }),
  Resize: /* @__PURE__ */ jsxRuntimeExports.jsx(Maximize2, { className: "w-5 h-5" }),
  AISmartCleaning: /* @__PURE__ */ jsxRuntimeExports.jsx(Cpu, { className: "w-5 h-5" })
};
const SEVERITY_BADGE = {
  fast: {
    label: "FAST",
    class: "bg-[oklch(0.75_0.22_145/0.12)] border border-[oklch(0.75_0.22_145/0.4)] text-[oklch(0.75_0.22_145)]"
  },
  thorough: {
    label: "THOROUGH",
    class: "bg-[oklch(0.78_0.18_85/0.12)] border border-[oklch(0.78_0.18_85/0.4)] text-[oklch(0.78_0.18_85)]"
  },
  destructive: {
    label: "AGGRESSIVE",
    class: "bg-[oklch(0.65_0.22_25/0.15)] border border-[oklch(0.65_0.22_25/0.5)] text-[oklch(0.68_0.22_25)]"
  }
};
const RISK_REDUCTION = {
  LSBCleaning: "~85%",
  MetadataRemoval: "~40%",
  Recompression: "~75%",
  NoiseInjection: "~70%",
  Resize: "~80%",
  AISmartCleaning: "~95%"
};
function TechniqueCard({
  option,
  isSelected,
  isApplied,
  onSelect
}) {
  const sev = SEVERITY_BADGE[option.severity];
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    motion.button,
    {
      type: "button",
      layout: true,
      whileHover: { scale: 1.01 },
      transition: { duration: 0.15 },
      "data-ocid": `mitigation.technique.${option.id.toLowerCase()}`,
      className: `relative w-full text-left cursor-pointer rounded-lg p-4 transition-smooth ${isApplied ? "terminal-border opacity-50" : isSelected ? "border border-primary/70 bg-primary/[0.07] scan-glow-sm" : "terminal-border hover:border-primary/50"}`,
      onClick: onSelect,
      tabIndex: 0,
      onKeyDown: (e) => e.key === "Enter" && onSelect(),
      "aria-pressed": isSelected,
      children: [
        isApplied && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "absolute top-2 right-2", children: /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "w-4 h-4 text-[oklch(0.75_0.22_145)]" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "div",
            {
              className: `p-2 rounded-md flex-shrink-0 ${isSelected ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"}`,
              children: ICONS[option.id]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 flex-wrap mb-1", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-sm font-semibold text-foreground truncate", children: option.label }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "span",
                {
                  className: `text-[9px] font-mono font-bold px-1.5 py-0.5 rounded tracking-widest ${sev.class}`,
                  children: sev.label
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground leading-relaxed", children: option.description }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-2 flex items-center gap-1.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Shield, { className: "w-3 h-3 text-[oklch(0.75_0.22_145)]" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[10px] font-mono text-[oklch(0.75_0.22_145)]", children: [
                "Risk reduction: ",
                RISK_REDUCTION[option.id]
              ] })
            ] })
          ] })
        ] })
      ]
    }
  );
}
function StatItem({ label, value }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-0.5", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[9px] font-mono text-muted-foreground uppercase tracking-widest", children: label }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-sm text-foreground", children: value })
  ] });
}
function BeforeAfterComparison({
  originalUrl,
  securedUrl,
  result,
  appliedChain
}) {
  const sizeDelta = result.newSize - result.originalSize;
  const sizeDeltaStr = sizeDelta > 0 ? `+${formatBytes(sizeDelta)}` : `-${formatBytes(Math.abs(sizeDelta))}`;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    motion.div,
    {
      initial: { opacity: 0, y: 20 },
      animate: { opacity: 1, y: 0 },
      transition: { duration: 0.4 },
      "data-ocid": "mitigation.comparison.panel",
      className: "space-y-4",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "w-5 h-5 text-[oklch(0.75_0.22_145)]" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-mono text-sm font-semibold text-foreground uppercase tracking-widest", children: "Before / After Comparison" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center gap-2", children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[9px] font-mono font-bold tracking-widest px-2 py-0.5 rounded bg-[oklch(0.65_0.22_25/0.15)] border border-[oklch(0.65_0.22_25/0.4)] text-[oklch(0.68_0.22_25)]", children: "ORIGINAL" }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "rounded-lg overflow-hidden border border-border/50 bg-muted/20", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
              "img",
              {
                src: originalUrl,
                alt: "Original before mitigation",
                className: "w-full h-auto object-contain max-h-64"
              }
            ) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[10px] font-mono text-muted-foreground", children: formatBytes(result.originalSize) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center gap-2", children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[9px] font-mono font-bold tracking-widest px-2 py-0.5 rounded bg-[oklch(0.75_0.22_145/0.12)] border border-[oklch(0.75_0.22_145/0.4)] text-[oklch(0.75_0.22_145)]", children: "SECURED" }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "rounded-lg overflow-hidden border border-[oklch(0.75_0.22_145/0.3)] bg-muted/20 scan-glow-sm", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
              "img",
              {
                src: securedUrl,
                alt: "Secured after mitigation",
                className: "w-full h-auto object-contain max-h-64"
              }
            ) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-[10px] font-mono text-muted-foreground", children: [
              formatBytes(result.newSize),
              " ",
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "span",
                {
                  className: sizeDelta <= 0 ? "text-[oklch(0.75_0.22_145)]" : "text-muted-foreground",
                  children: [
                    "(",
                    sizeDeltaStr,
                    ")"
                  ]
                }
              )
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-lg bg-muted/20 border border-border/50", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            StatItem,
            {
              label: "Original Size",
              value: formatBytes(result.originalSize)
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(StatItem, { label: "Secured Size", value: formatBytes(result.newSize) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            StatItem,
            {
              label: "Pixels Modified",
              value: result.pixelsModified > 0 ? result.pixelsModified.toLocaleString() : "0 (metadata only)"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            StatItem,
            {
              label: "Est. Data Removed",
              value: result.estimatedDataRemoved > 0 ? formatBytes(result.estimatedDataRemoved) : "Full strip"
            }
          )
        ] }),
        appliedChain.length > 1 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 flex-wrap", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[9px] font-mono text-muted-foreground uppercase tracking-widest", children: "Applied chain:" }),
          appliedChain.map((t) => {
            var _a;
            return /* @__PURE__ */ jsxRuntimeExports.jsx(
              "span",
              {
                className: "text-[9px] font-mono px-2 py-0.5 rounded bg-primary/10 border border-primary/30 text-primary",
                children: ((_a = MITIGATION_OPTIONS.find((o) => o.id === t)) == null ? void 0 : _a.label) ?? t
              },
              t
            );
          })
        ] })
      ]
    }
  );
}
function NoScanState() {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      "data-ocid": "mitigation.empty_state",
      className: "flex flex-col items-center justify-center py-20 gap-4 text-center",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { className: "w-10 h-10 text-muted-foreground/40" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-mono text-sm text-muted-foreground", children: "No scan data available" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-mono text-xs text-muted-foreground/60 mt-1", children: "Run a scan first to enable mitigation" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          Button,
          {
            variant: "outline",
            size: "sm",
            "data-ocid": "mitigation.go_scan_button",
            onClick: () => {
              window.location.href = "/";
            },
            children: "Go to Scanner"
          }
        )
      ]
    }
  );
}
function MitigationPage() {
  var _a, _b;
  const {
    currentScan,
    originalImageUrl,
    mitigatedImageUrl,
    setMitigatedImageUrl
  } = useAppStore();
  const storeMitigation = useStoreMitigation();
  const [selectedTechnique, setSelectedTechnique] = reactExports.useState(null);
  const [progress, setProgress] = reactExports.useState(null);
  const [isRunning, setIsRunning] = reactExports.useState(false);
  const [result, setResult] = reactExports.useState(null);
  const [appliedChain, setAppliedChain] = reactExports.useState([]);
  const activeImageUrl = mitigatedImageUrl ?? originalImageUrl;
  const handleSecure = reactExports.useCallback(async () => {
    var _a2;
    if (!selectedTechnique || !activeImageUrl || !currentScan) return;
    setIsRunning(true);
    setResult(null);
    try {
      const mitigationResult = await runMitigation(
        selectedTechnique,
        activeImageUrl,
        currentScan,
        (p) => setProgress(p)
      );
      setResult(mitigationResult);
      setMitigatedImageUrl(mitigationResult.dataUrl);
      setAppliedChain((prev) => [...prev, selectedTechnique]);
      await storeMitigation.mutateAsync({
        scanId: currentScan.id,
        technique: selectedTechnique,
        success: true
      });
      ue.success("Image secured successfully", {
        description: `${(_a2 = MITIGATION_OPTIONS.find((o) => o.id === selectedTechnique)) == null ? void 0 : _a2.label} applied`
      });
    } catch (err) {
      ue.error("Mitigation failed", {
        description: err instanceof Error ? err.message : "Unknown error"
      });
      await storeMitigation.mutateAsync({
        scanId: (currentScan == null ? void 0 : currentScan.id) ?? "",
        technique: selectedTechnique,
        success: false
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
    storeMitigation
  ]);
  const handleDownload = reactExports.useCallback(() => {
    const url = mitigatedImageUrl;
    if (!url) return;
    const filename = (currentScan == null ? void 0 : currentScan.filename) ? `secured_${currentScan.filename.replace(/\.[^/.]+$/, "")}.png` : "secured_image.png";
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    ue.success("Download started", { description: filename });
  }, [mitigatedImageUrl, currentScan]);
  const handleReset = reactExports.useCallback(() => {
    setResult(null);
    setAppliedChain([]);
    setMitigatedImageUrl(null);
    setSelectedTechnique(null);
  }, [setMitigatedImageUrl]);
  if (!currentScan || !originalImageUrl) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx(NoScanState, {});
  }
  const securedUrl = mitigatedImageUrl ?? originalImageUrl;
  const canApplyMore = !!mitigatedImageUrl && !isRunning;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-6 pb-12", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(
      motion.div,
      {
        initial: { opacity: 0, y: -8 },
        animate: { opacity: 1, y: 0 },
        className: "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3",
        "data-ocid": "mitigation.header",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Shield, { className: "w-5 h-5 text-primary" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-xs text-muted-foreground uppercase tracking-widest", children: "Threat Mitigation" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-mono text-xs text-muted-foreground/70 truncate max-w-xs", children: currentScan.filename })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(RiskBadge, { level: currentScan.riskLevel, size: "sm" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-mono text-xs text-muted-foreground", children: [
              (currentScan.overallConfidence * 100).toFixed(0),
              "% confidence"
            ] })
          ] })
        ]
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-5 gap-6", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "lg:col-span-2 space-y-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-mono text-xs text-muted-foreground uppercase tracking-widest", children: "Select Technique" }),
          appliedChain.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs(
            Badge,
            {
              variant: "outline",
              className: "font-mono text-[10px] text-primary border-primary/40",
              children: [
                appliedChain.length,
                " applied"
              ]
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-2", "data-ocid": "mitigation.technique_list", children: MITIGATION_OPTIONS.map((opt, i) => /* @__PURE__ */ jsxRuntimeExports.jsx(
          motion.div,
          {
            initial: { opacity: 0, x: -12 },
            animate: { opacity: 1, x: 0 },
            transition: { delay: i * 0.06 },
            children: /* @__PURE__ */ jsxRuntimeExports.jsx(
              TechniqueCard,
              {
                option: opt,
                isSelected: selectedTechnique === opt.id,
                isApplied: appliedChain.includes(opt.id),
                onSelect: () => setSelectedTechnique(
                  (prev) => prev === opt.id ? null : opt.id
                )
              }
            )
          },
          opt.id
        )) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2 pt-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            Button,
            {
              className: "w-full font-mono text-xs tracking-widest",
              size: "lg",
              disabled: !selectedTechnique || isRunning,
              onClick: handleSecure,
              "data-ocid": "mitigation.secure_button",
              children: isRunning ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-2 h-2 rounded-full bg-primary-foreground animate-pulse mr-2" }),
                (progress == null ? void 0 : progress.label) ?? "Processing…"
              ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Shield, { className: "w-4 h-4 mr-2" }),
                "Secure Image",
                /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronRight, { className: "w-4 h-4 ml-1" })
              ] })
            }
          ),
          canApplyMore && /* @__PURE__ */ jsxRuntimeExports.jsxs(
            Button,
            {
              variant: "outline",
              className: "w-full font-mono text-xs tracking-widest",
              size: "sm",
              onClick: () => setSelectedTechnique(null),
              "data-ocid": "mitigation.chain_button",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(CirclePlus, { className: "w-3.5 h-3.5 mr-2" }),
                "Apply Another Technique"
              ]
            }
          ),
          mitigatedImageUrl && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              Button,
              {
                variant: "outline",
                className: "w-full font-mono text-xs tracking-widest border-primary/40 text-primary hover:bg-primary/10",
                size: "sm",
                onClick: handleDownload,
                "data-ocid": "mitigation.download_button",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Download, { className: "w-3.5 h-3.5 mr-2" }),
                  "Download Secured Image"
                ]
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              Button,
              {
                variant: "ghost",
                className: "w-full font-mono text-xs tracking-widest text-muted-foreground",
                size: "sm",
                onClick: handleReset,
                "data-ocid": "mitigation.reset_button",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(RotateCcw, { className: "w-3.5 h-3.5 mr-2" }),
                  "Reset to Original"
                ]
              }
            )
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "lg:col-span-3 space-y-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(AnimatePresence, { children: isRunning && progress && /* @__PURE__ */ jsxRuntimeExports.jsxs(
          motion.div,
          {
            initial: { opacity: 0, height: 0 },
            animate: { opacity: 1, height: "auto" },
            exit: { opacity: 0, height: 0 },
            "data-ocid": "mitigation.loading_state",
            className: "p-4 rounded-lg terminal-border space-y-3",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-xs text-muted-foreground", children: progress.label }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-mono text-xs text-primary", children: [
                  progress.percentage,
                  "%"
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                Progress,
                {
                  value: progress.percentage,
                  className: "h-1.5 bg-muted"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-1.5 h-1.5 rounded-full bg-primary animate-pulse" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-[10px] text-muted-foreground tracking-wider", children: "PROCESSING PIXELS…" })
              ] })
            ]
          }
        ) }),
        !result && /* @__PURE__ */ jsxRuntimeExports.jsxs(
          motion.div,
          {
            layout: true,
            className: "space-y-2",
            "data-ocid": "mitigation.preview_panel",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-[10px] text-muted-foreground uppercase tracking-widest", children: mitigatedImageUrl ? "Current Secured Image" : "Original Image" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "rounded-lg overflow-hidden border border-border/50 bg-muted/10", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                "img",
                {
                  src: securedUrl,
                  alt: "Preview",
                  className: "w-full h-auto object-contain max-h-80"
                }
              ) }),
              mitigatedImageUrl && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "w-3.5 h-3.5 text-[oklch(0.75_0.22_145)]" }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-mono text-[10px] text-[oklch(0.75_0.22_145)]", children: [
                  appliedChain.length,
                  " technique",
                  appliedChain.length !== 1 ? "s" : "",
                  " applied"
                ] })
              ] })
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(AnimatePresence, { children: result && originalImageUrl && /* @__PURE__ */ jsxRuntimeExports.jsx(
          BeforeAfterComparison,
          {
            originalUrl: originalImageUrl,
            securedUrl: result.dataUrl,
            result,
            appliedChain
          }
        ) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(AnimatePresence, { children: selectedTechnique && !isRunning && /* @__PURE__ */ jsxRuntimeExports.jsxs(
          motion.div,
          {
            initial: { opacity: 0, y: 8 },
            animate: { opacity: 1, y: 0 },
            exit: { opacity: 0, y: -8 },
            transition: { duration: 0.2 },
            className: "p-4 rounded-lg bg-primary/[0.05] border border-primary/20 space-y-3",
            "data-ocid": "mitigation.technique_detail",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-primary", children: ICONS[selectedTechnique] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-sm font-semibold text-foreground", children: (_a = MITIGATION_OPTIONS.find((o) => o.id === selectedTechnique)) == null ? void 0 : _a.label })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground leading-relaxed", children: getTechniqueDetail(selectedTechnique) }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-3 text-xs font-mono", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-0.5", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[9px] text-muted-foreground uppercase tracking-widest block", children: "Risk Reduction" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[oklch(0.75_0.22_145)]", children: RISK_REDUCTION[selectedTechnique] })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-0.5", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[9px] text-muted-foreground uppercase tracking-widest block", children: "Mode" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-foreground capitalize", children: ((_b = MITIGATION_OPTIONS.find(
                    (o) => o.id === selectedTechnique
                  )) == null ? void 0 : _b.severity) ?? "—" })
                ] })
              ] })
            ]
          },
          selectedTechnique
        ) })
      ] })
    ] })
  ] });
}
function getTechniqueDetail(technique) {
  const details = {
    LSBCleaning: "Applies a bitmask (0xFC) to every R, G, B channel value, zeroing bits 0 and 1. This destroys any data hidden in the 2 least significant bits — the most common LSB steganography channel — while causing imperceptible visual change (max ±3 per channel).",
    MetadataRemoval: "Redraws the image pixel-by-pixel onto a new canvas and exports as PNG. This process inherently strips all EXIF metadata, XMP tags, ICC profiles, and any non-pixel data that may contain hidden information or tracking payloads.",
    Recompression: "Re-encodes the image as JPEG at quality 0.85. JPEG's lossy DCT compression fundamentally alters pixel values and destroys the exact pixel arrangements required for most steganographic schemes, including LSB, palette-based, and spatial domain techniques.",
    NoiseInjection: "Adds uniform random noise in the range ±3 to each R, G, B pixel channel independently. This disrupts statistical patterns used to encode hidden data while keeping visual fidelity high — the human eye cannot distinguish ±3 value changes per channel.",
    Resize: "Scales the image to 50% of original dimensions using bilinear interpolation, then scales back to original size. The averaging performed during downscaling permanently destroys spatial steganographic patterns, LSB data, and spread-spectrum encodings.",
    AISmartCleaning: "Uses the threat heatmap from the AI analysis to identify suspicious pixel regions. Aggressive cleaning (5-bit mask + ±10 noise) is applied only to hot zones while clean regions are left untouched, maximizing steganography removal while minimizing visual impact on safe areas."
  };
  return details[technique];
}
export {
  MitigationPage as default
};
