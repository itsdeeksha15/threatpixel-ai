import { c as createLucideIcon, j as jsxRuntimeExports } from "./index-By1Pc2pW.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  ["path", { d: "M12 15V3", key: "m9g1x1" }],
  ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", key: "ih7n3h" }],
  ["path", { d: "m7 10 5 5 5-5", key: "brsn70" }]
];
const Download = createLucideIcon("download", __iconNode);
const config = {
  Low: {
    label: "LOW RISK",
    className: "bg-[oklch(0.75_0.22_145/0.12)] border border-[oklch(0.75_0.22_145/0.4)] text-[oklch(0.75_0.22_145)]",
    dot: "bg-[oklch(0.75_0.22_145)]"
  },
  Medium: {
    label: "MEDIUM RISK",
    className: "bg-[oklch(0.78_0.18_85/0.12)] border border-[oklch(0.78_0.18_85/0.4)] text-[oklch(0.78_0.18_85)]",
    dot: "bg-[oklch(0.78_0.18_85)]"
  },
  High: {
    label: "HIGH RISK",
    className: "bg-[oklch(0.65_0.22_25/0.15)] border border-[oklch(0.65_0.22_25/0.5)] text-[oklch(0.68_0.22_25)]",
    dot: "bg-[oklch(0.68_0.22_25)]"
  }
};
const sizeClass = {
  sm: "text-[10px] px-1.5 py-0.5 gap-1",
  md: "text-xs px-2.5 py-1 gap-1.5",
  lg: "text-sm px-3 py-1.5 gap-2"
};
function RiskBadge({
  level,
  size = "md",
  pulse = false
}) {
  const c = config[level];
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "span",
    {
      className: `inline-flex items-center font-mono font-semibold tracking-widest rounded ${c.className} ${sizeClass[size]}`,
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "span",
          {
            className: `rounded-full flex-shrink-0 ${c.dot} ${size === "sm" ? "w-1.5 h-1.5" : "w-2 h-2"} ${pulse && level === "High" ? "animate-pulse-threat" : ""}`
          }
        ),
        c.label
      ]
    }
  );
}
export {
  Download as D,
  RiskBadge as R
};
